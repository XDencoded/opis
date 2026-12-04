import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

const unitInclude = {
	Item: {
		include: { Category: true }
	},
	Holder: {
		include: { Department: true, Position: true }
	}
}

const ACTIONS = ['issue', 'return', 'break', 'repair', 'writeoff', 'lost']

async function assertEmployeeExists(res, employeeId) {
	if (!employeeId) return
	const employee = await prisma.employee.findUnique({
		where: { id: +employeeId }
	})

	if (!employee) {
		res.status(400)
		throw new Error('Employee not found')
	}
}

function badRequest(message) {
	const error = new Error(message)
	error.statusCode = 400
	return error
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
	const { itemId, inventoryNumber, location, comment, employeeId } = req.body

	if (!itemId) {
		res.status(400)
		throw new Error('itemId is required')
	}

	const item = await prisma.item.findUnique({
		where: { id: +itemId }
	})

	if (!item) {
		res.status(400)
		throw new Error('Item not found')
	}

	if (item.needsInventoryNumber && !inventoryNumber?.trim()) {
		throw badRequest(
			`Для товара «${item.name}» обязателен инвентарный номер (штучный учёт)`
		)
	}

	if (employeeId) {
		await assertEmployeeExists(res, employeeId)
		if (!item.needsInventoryNumber && item.stockQuantity < 1) {
			throw badRequest(
				`На складе нет единиц товара «${item.name}» — сначала укажите количество на странице «Товары»`
			)
		}
	}

	try {
		const unit = await prisma.$transaction(async tx => {
			const created = await tx.unit.create({
				data: {
					itemId: item.id,
					inventoryNumber: item.needsInventoryNumber
						? inventoryNumber.trim()
						: null,
					location: employeeId ? null : location?.trim() || null,
					comment: comment?.trim() || null,
					...(employeeId
						? { isIssued: true, issuedTo: +employeeId, issuedAt: new Date() }
						: {})
				},
				include: unitInclude
			})

			if (employeeId) {
				if (!item.needsInventoryNumber) {
					await tx.item.update({
						where: { id: item.id },
						data: { stockQuantity: { decrement: 1 } }
					})
				}
				await tx.movement.create({
					data: {
						unitId: created.id,
						action: 'issue',
						employeeId: +employeeId
					}
				})
			}

			return created
		})

		res.status(201).json(unit)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Единица с таким инвентарным номером уже существует')
		}
		throw error
	}
})

//@desc     Update unit
//@route    PUT /api/units/:id
//@access   Private
export const putUnit = asyncHandler(async (req, res) => {
	const { itemId, inventoryNumber, location, comment } = req.body

	const existingUnit = await prisma.unit.findUnique({
		where: { id: +req.params.id }
	})

	if (!existingUnit) {
		res.status(404)
		throw new Error('Unit not found')
	}

	const finalItemId = itemId !== undefined ? +itemId : existingUnit.itemId

	if (itemId !== undefined && +itemId !== existingUnit.itemId) {
		const item = await prisma.item.findUnique({
			where: { id: +itemId }
		})

		if (!item) {
			res.status(400)
			throw new Error('Item not found')
		}
	}

	const finalItem = await prisma.item.findUnique({
		where: { id: finalItemId }
	})

	const finalInventoryNumber =
		inventoryNumber === undefined
			? existingUnit.inventoryNumber
			: inventoryNumber?.trim() || null

	if (finalItem?.needsInventoryNumber && !finalInventoryNumber) {
		throw badRequest(
			`Для товара «${finalItem.name}» обязателен инвентарный номер (штучный учёт)`
		)
	}

	try {
		const unit = await prisma.unit.update({
			where: { id: existingUnit.id },
			data: {
				itemId: finalItemId,
				inventoryNumber: finalItem?.needsInventoryNumber
					? finalInventoryNumber
					: null,
				location:
					location === undefined
						? existingUnit.location
						: location?.trim() || null,
				comment:
					comment === undefined
						? existingUnit.comment
						: comment?.trim() || null
			},
			include: unitInclude
		})
		res.json(unit)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Единица с таким инвентарным номером уже существует')
		}
		throw error
	}
})

//@desc     Unit action: issue / return / break / repair / writeoff
//@route    POST /api/units/:id/movements
//@access   Private
export const moveUnit = asyncHandler(async (req, res) => {
	const { action, employeeId, note } = req.body

	if (!ACTIONS.includes(action)) {
		res.status(400)
		throw new Error(`action must be one of: ${ACTIONS.join(', ')}`)
	}

	const unit = await prisma.unit.findUnique({
		where: { id: +req.params.id },
		include: { Item: true }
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
		await assertEmployeeExists(res, employeeId)
		if (unit.isIssued) {
			throw badRequest(
				'Этот экземпляр уже выдан — сначала верните его, затем выдайте другому сотруднику'
			)
		}
		if (unit.isBroken) {
			throw badRequest('Экземпляр сломан — сначала выполните ремонт')
		}
		if (!unit.Item.needsInventoryNumber && unit.Item.stockQuantity < 1) {
			throw badRequest(
				`На складе нет единиц товара «${unit.Item.name}» — пополните количество на странице «Товары»`
			)
		}
	}

	if (action === 'return' && !unit.isIssued) {
		res.status(400)
		throw new Error('Единица не выдана')
	}

	if (action === 'break' && unit.isBroken) {
		throw badRequest('Экземпляр уже помечен как сломанный')
	}

	if (action === 'repair' && !unit.isBroken && !unit.isWrittenOff) {
		throw badRequest('Экземпляр не сломан — ремонт не требуется')
	}

	const data = {
		break: { isBroken: true },
		repair: { isBroken: false },
		writeoff: {
			isWrittenOff: true,
			isIssued: false,
			issuedTo: null,
			issuedAt: null,
			location: null
		},
		lost: {
			isLost: true,
			isIssued: false,
			issuedTo: null,
			issuedAt: null,
			location: null
		},
		return: {
			isIssued: false,
			issuedTo: null,
			issuedAt: null
		},
		issue: {
			isIssued: true,
			issuedTo: +employeeId,
			issuedAt: new Date(),
			location: null
		}
	}[action]

	const result = await prisma.$transaction(async tx => {
			if (!unit.Item.needsInventoryNumber) {
				if (action === 'issue') {
					await tx.item.update({
						where: { id: unit.Item.id },
						data: { stockQuantity: { decrement: 1 } }
					})
				} else if (action === 'return') {
					await tx.item.update({
						where: { id: unit.Item.id },
						data: { stockQuantity: { increment: 1 } }
					})
				} else if (
					(action === 'writeoff' || action === 'lost') &&
					!unit.isIssued
				) {
					await tx.item.update({
						where: { id: unit.Item.id },
						data: { stockQuantity: { decrement: 1 } }
					})
				}
			}

			await tx.unit.update({
				where: { id: unit.id },
				data
			})

			const movement = await tx.movement.create({
				data: {
					unitId: unit.id,
					action,
					employeeId: employeeId ? +employeeId : null,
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
		where: { id: +req.params.id },
		include: { Item: true }
	})

	if (!unit) {
		res.status(404)
		throw new Error('Unit not found')
	}

	await prisma.$transaction(async tx => {
		if (
			!unit.isIssued &&
			!unit.isWrittenOff &&
			!unit.isLost &&
			!unit.Item.needsInventoryNumber
		) {
			await tx.item.update({
				where: { id: unit.Item.id },
				data: { stockQuantity: { decrement: 1 } }
			})
		}
		await tx.unit.delete({
			where: { id: unit.id }
		})
	})

	res.json({
		message: 'Unit deleted',
		deletedUnit: unit
	})
})
