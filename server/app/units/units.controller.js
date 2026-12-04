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

const ACTIONS = ['issue', 'return', 'break', 'repair', 'writeoff']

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

	if (employeeId) {
		await assertEmployeeExists(res, employeeId)
	}

	try {
		const unit = await prisma.unit.create({
			data: {
				itemId: +itemId,
				inventoryNumber: inventoryNumber?.trim() || null,
				location: employeeId ? null : location?.trim() || null,
				comment: comment?.trim() || null,
				...(employeeId
					? { isIssued: true, issuedTo: +employeeId, issuedAt: new Date() }
					: {})
			},
			include: unitInclude
		})
		if (employeeId) {
			await prisma.movement.create({
				data: {
					unitId: unit.id,
					action: 'issue',
					employeeId: +employeeId
				}
			})
		}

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

	if (itemId !== undefined && +itemId !== existingUnit.itemId) {
		const item = await prisma.item.findUnique({
			where: { id: +itemId }
		})

		if (!item) {
			res.status(400)
			throw new Error('Item not found')
		}
	}

	try {
		const unit = await prisma.unit.update({
			where: { id: existingUnit.id },
			data: {
				itemId: itemId !== undefined ? +itemId : existingUnit.itemId,
				inventoryNumber:
					inventoryNumber === undefined
						? existingUnit.inventoryNumber
						: inventoryNumber?.trim() || null,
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
		where: { id: +req.params.id }
	})

	if (!unit) {
		res.status(404)
		throw new Error('Unit not found')
	}

	if (unit.isWrittenOff && action !== 'repair') {
		res.status(400)
		throw new Error('Единица списана — операции недоступны')
	}

	if (action === 'issue') {
		if (!employeeId) {
			res.status(400)
			throw new Error('employeeId is required for issue')
		}
		await assertEmployeeExists(res, employeeId)
	}

	if (action === 'return' && !unit.isIssued) {
		res.status(400)
		throw new Error('Единица не выдана')
	}

	const data = {
		break: { isBroken: true },
		repair: { isBroken: false, isWrittenOff: false },
		writeoff: { isWrittenOff: true, isIssued: false, issuedTo: null },
		return: {
			isIssued: false,
			issuedTo: null,
			issuedAt: null
		},
		issue: {
			isIssued: true,
			isBroken: false,
			issuedTo: +employeeId,
			issuedAt: new Date(),
			location: null
		}
	}[action]

	const updatedUnit = await prisma.unit.update({
		where: { id: unit.id },
		data
	})

	const movement = await prisma.movement.create({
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

	const full = await prisma.unit.findUnique({
		where: { id: unit.id },
		include: unitInclude
	})

	res.status(201).json({ unit: full, movement })
})

//@desc     Delete unit
//@route    DELETE /api/units/:id
//@access   Private
export const deleteUnit = asyncHandler(async (req, res) => {
	try {
		const unit = await prisma.unit.delete({
			where: { id: +req.params.id }
		})
		res.json({
			message: 'Unit deleted',
			deletedUnit: unit
		})
	} catch (error) {
		if (error.code === 'P2003') {
			res.status(400)
			throw new Error('Нельзя удалить единицу, она входит в комплект')
		}
		res.status(404)
		throw new Error('Unit not found')
	}
})
