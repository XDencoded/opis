import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

const kitInclude = {
	Components: {
		include: {
			Unit: {
				include: {
					Item: true
				}
			}
		}
	}
}

//@desc     Get all kits
//@route    GET /api/kits
//@access   Private
export const getKits = asyncHandler(async (req, res) => {
	const kits = await prisma.kit.findMany({
		orderBy: { id: 'asc' },
		include: kitInclude
	})
	res.json(kits)
})

//@desc     Create kit
//@route    POST /api/kits
//@access   Private
export const createKit = asyncHandler(async (req, res) => {
	const { name } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	const kit = await prisma.kit.create({
		data: { name: name.trim() },
		include: kitInclude
	})
	res.status(201).json(kit)
})

//@desc     Add unit to kit
//@route    POST /api/kits/:id/components
//@access   Private
export const addComponent = asyncHandler(async (req, res) => {
	const { unitId } = req.body

	if (!unitId) {
		res.status(400)
		throw new Error('unitId is required')
	}

	const kit = await prisma.kit.findUnique({
		where: { id: +req.params.id }
	})

	if (!kit) {
		res.status(404)
		throw new Error('Kit not found')
	}

	const unit = await prisma.unit.findUnique({
		where: { id: +unitId }
	})

	if (!unit) {
		res.status(400)
		throw new Error('Unit not found')
	}

	const existing = await prisma.kitComponent.findUnique({
		where: { kitId_unitId: { kitId: kit.id, unitId: +unitId } }
	})

	if (existing) {
		res.status(400)
		throw new Error('Эта единица уже в комплекте')
	}

	await prisma.kitComponent.create({
		data: { kitId: kit.id, unitId: +unitId }
	})

	const full = await prisma.kit.findUnique({
		where: { id: kit.id },
		include: kitInclude
	})
	res.status(201).json(full)
})

//@desc     Remove unit from kit
//@route    DELETE /api/kits/:id/components/:unitId
//@access   Private
export const removeComponent = asyncHandler(async (req, res) => {
	const existing = await prisma.kitComponent.findUnique({
		where: {
			kitId_unitId: {
				kitId: +req.params.id,
				unitId: +req.params.unitId
			}
		}
	})

	if (!existing) {
		res.status(404)
		throw new Error('Component not found in this kit')
	}

	await prisma.kitComponent.delete({
		where: {
			kitId_unitId: {
				kitId: existing.kitId,
				unitId: existing.unitId
			}
		}
	})

	const full = await prisma.kit.findUnique({
		where: { id: existing.kitId },
		include: kitInclude
	})
	res.json(full)
})

//@desc     Delete kit
//@route    DELETE /api/kits/:id
//@access   Private
export const deleteKit = asyncHandler(async (req, res) => {
	try {
		const kit = await prisma.kit.delete({
			where: { id: +req.params.id }
		})
		res.json({
			message: 'Kit deleted',
			deletedKit: kit
		})
	} catch (error) {
		res.status(404)
		throw new Error('Kit not found')
	}
})
