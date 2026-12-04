import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

const unitInclude = {
	Category: true,
	Holder: {
		include: { Department: true, Position: true }
	}
}

const ACTIONS = ['issue', 'return', 'break', 'repair', 'writeoff', 'lost']

function badRequest(message) {
	const error = new Error(message)
	error.statusCode = 400
	return error
}

async function assertEmployeeExists(employeeId) {
	if (!employeeId) return
	const employee = await prisma.employee.findUnique({
		where: { id: +employeeId }
	})

	if (!employee) {
		throw badRequest('Сотрудник не найден')
	}
}

async function assertCategoryExists(categoryId) {
	if (!categoryId) return
	const category = await prisma.itemCategory.findUnique({
		where: { id: +categoryId }
	})

	if (!category) {
		throw badRequest('Категория не найдена')
	}
}

//@desc     Get all units
//@route    GET /api/units
//@access   Private
export const getUnits = asyncHandler(async (req, res) => {
	const units = await prisma.unit.findMany({
		orderBy: { id: 'asc' },
		include: unitInclude
	})
	res.json(units)
})

//@desc     Create unit
//@route    POST /api/units
//@access   Private
export const createUnit = asyncHandler(async (req, res) => {
	const {
		name,
		categoryId,
		inventoryNumber,
		comment,
		employeeId,
		isBroken,
		isWrittenOff,
		isLost
	} = req.body

	if (!name?.trim()) {
		throw badRequest('Укажите наименование')
	}

	await assertCategoryExists(categoryId)
	await assertEmployeeExists(employeeId)

	if (isWrittenOff && isLost) {
		throw badRequest('Нельзя одновременно пометить экземпляр списанным и потерянным')
	}

	try {
		const unit = await prisma.$transaction(async tx => {
			const created = await tx.unit.create({
				data: {
					name: name.trim(),
					categoryId: categoryId ? +categoryId : null,
					inventoryNumber: inventoryNumber?.trim() || null,
					comment: comment?.trim() || null,
					isBroken: !!isBroken,
					isWrittenOff: !!isWrittenOff,
					isLost: !!isLost,
					...(employeeId
						? { issuedTo: +employeeId, issuedAt: new Date() }
						: {})
				},
				include: unitInclude
			})

			if (employeeId) {
				await tx.movement.create({
					data: {
						unitId: created.id,
						action: 'issue',
						employeeId: +employeeId,
						note: 'Первичная регистрация в учёте'
					}
				})
			}

			return created
		})

		res.status(201).json(unit)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Экземпляр с таким инвентарным номером уже существует')
		}
		throw error
	}
})

//@desc     Update unit (all fields except id)
//@route    PUT /api/units/:id
//@access   Private
export const putUnit = asyncHandler(async (req, res) => {
	const {
		name,
		categoryId,
		inventoryNumber,
		comment,
		employeeId,
		isBroken,
		isWrittenOff,
		isLost
	} = req.body

	const existing = await prisma.unit.findUnique({
		where: { id: +req.params.id }
	})

	if (!existing) {
		res.status(404)
		throw new Error('Unit not found')
	}

	if (name !== undefined && !name?.trim()) {
		throw badRequest('Наименование не может быть пустым')
	}

	await assertCategoryExists(categoryId)
	await assertEmployeeExists(employeeId)

	const finalWrittenOff = isWrittenOff === undefined ? existing.isWrittenOff : !!isWrittenOff
	const finalLost = isLost === undefined ? existing.isLost : !!isLost

	if (finalWrittenOff && finalLost) {
		throw badRequest('Нельзя одновременно пометить экземпляр списанным и потерянным')
	}

	const finalEmployeeId =
		employeeId === undefined ? existing.issuedTo : employeeId ? +employeeId : null

	if (finalWrittenOff || finalLost) {
		if (finalEmployeeId && finalEmployeeId !== existing.issuedTo) {
			throw badRequest(
				'Нельзя закрепить за сотрудником списанный или потерянный экземпляр'
			)
		}
	}

	const holderChanged = finalEmployeeId !== existing.issuedTo

	try {
		const unit = await prisma.$transaction(async tx => {
			const updated = await tx.unit.update({
				where: { id: existing.id },
				data: {
					name: name !== undefined ? name.trim() : existing.name,
					categoryId:
						categoryId === undefined ? existing.categoryId : categoryId ? +categoryId : null,
					inventoryNumber:
						inventoryNumber === undefined
							? existing.inventoryNumber
							: inventoryNumber?.trim() || null,
					comment: comment === undefined ? existing.comment : comment?.trim() || null,
					isBroken: isBroken === undefined ? existing.isBroken : !!isBroken,
					isWrittenOff: finalWrittenOff,
					isLost: finalLost,
					...(holderChanged
						? {
								issuedTo: finalEmployeeId,
								issuedAt: finalEmployeeId ? new Date() : null
							}
						: {})
				},
				include: unitInclude
			})

			if (holderChanged) {
				if (existing.issuedTo && !finalEmployeeId) {
					await tx.movement.create({
						data: {
							unitId: existing.id,
							action: 'return',
							employeeId: existing.issuedTo,
							note: 'Изменение в карточке учёта'
						}
					})
				} else if (finalEmployeeId) {
					await tx.movement.create({
						data: {
							unitId: existing.id,
							action: 'issue',
							employeeId: finalEmployeeId,
							note: 'Изменение в карточке учёта'
						}
					})
				}
			}

			return updated
		})

		res.json(unit)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Экземпляр с таким инвентарным номером уже существует')
		}
		throw error
	}
})

//@desc     Unit action: issue / return / break / repair / writeoff / lost
//@route    POST /api/units/:id/movements
//@access   Private
export const moveUnit = asyncHandler(async (req, res) => {
	const { action, employeeId, note } = req.body

	if (!ACTIONS.includes(action)) {
		res.status(400)
		throw new Error(`action must be one of: ${ACTIONS.join(', ')}`)
	}

	const unit = await prisma.unit.findUnique({
		where: { id: +req.params.id }
	})

	if (!unit) {
		res.status(404)
		throw new Error('Unit not found')
	}

	if (unit.isWrittenOff) {
		throw badRequest('Экземпляр списан — операции недоступны')
	}

	if (unit.isLost) {
		throw badRequest('Экземпляр помечен как потерянный — операции недоступны')
	}

	if (action === 'issue') {
		if (!employeeId) {
			res.status(400)
			throw new Error('employeeId is required for issue')
		}
		await assertEmployeeExists(employeeId)
		if (unit.issuedTo) {
			throw badRequest(
				'Этот экземпляр уже закреплён за сотрудником — сначала верните его'
			)
		}
	}

	if (action === 'return' && !unit.issuedTo) {
		res.status(400)
		throw new Error('Экземпляр ни за кем не закреплён')
	}

	if (action === 'break' && unit.isBroken) {
		throw badRequest('Экземпляр уже помечен как сломанный')
	}

	if (action === 'repair' && !unit.isBroken) {
		throw badRequest('Экземпляр не сломан — ремонт не требуется')
	}

	const data = {
		break: { isBroken: true },
		repair: { isBroken: false },
		writeoff: {
			isWrittenOff: true,
			issuedTo: null,
			issuedAt: null
		},
		lost: {
			isLost: true,
			issuedTo: null,
			issuedAt: null
		},
		return: {
			issuedTo: null,
			issuedAt: null
		},
		issue: {
			issuedTo: +employeeId,
			issuedAt: new Date()
		}
	}[action]

	const result = await prisma.$transaction(async tx => {
		await tx.unit.update({
			where: { id: unit.id },
			data
		})

		const movement = await tx.movement.create({
			data: {
				unitId: unit.id,
				action,
				employeeId:
					action === 'issue'
						? +employeeId
						: action === 'return'
							? unit.issuedTo
							: employeeId
								? +employeeId
								: null,
				note: note?.trim() || null
			},
			include: {
				Employee: true
			}
		})

		const full = await tx.unit.findUnique({
			where: { id: unit.id },
			include: unitInclude
		})

		return { unit: full, movement }
	})

	res.status(201).json(result)
})

//@desc     Delete unit
//@route    DELETE /api/units/:id
//@access   Private
export const deleteUnit = asyncHandler(async (req, res) => {
	const unit = await prisma.unit.findUnique({
		where: { id: +req.params.id }
	})

	if (!unit) {
		res.status(404)
		throw new Error('Unit not found')
	}

	await prisma.unit.delete({
		where: { id: unit.id }
	})

	res.json({
		message: 'Unit deleted',
		deletedUnit: unit
	})
})
