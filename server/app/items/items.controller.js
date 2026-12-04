import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

const itemInclude = {
	Category: true,
	_count: {
		select: { Units: true }
	}
}

//@desc     Get all items
//@route    GET /api/items
//@access   Private
export const getItems = asyncHandler(async (req, res) => {
	const [items, issued, inactive] = await Promise.all([
		prisma.item.findMany({
			orderBy: { id: 'asc' },
			include: itemInclude
		}),
		prisma.unit.groupBy({
			by: ['itemId'],
			_count: { _all: true },
			where: { isIssued: true }
		}),
		prisma.unit.groupBy({
			by: ['itemId'],
			_count: { _all: true },
			where: { OR: [{ isLost: true }, { isWrittenOff: true }] }
		})
	])
	const issuedByItem = new Map(issued.map(row => [row.itemId, row._count._all]))
	const inactiveByItem = new Map(inactive.map(row => [row.itemId, row._count._all]))
	res.json(
		items.map(item => ({
			...item,
			issuedCount: issuedByItem.get(item.id) ?? 0,
			inactiveCount: inactiveByItem.get(item.id) ?? 0
		}))
	)
})

//@desc     Create item
//@route    POST /api/items
//@access   Private
export const createItem = asyncHandler(async (req, res) => {
	const { name, categoryId, needsInventoryNumber, stockQuantity, description } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	if (categoryId) {
		const category = await prisma.itemCategory.findUnique({
			where: { id: +categoryId }
		})

		if (!category) {
			res.status(400)
			throw new Error('Category not found')
		}
	}

	const item = await prisma.item.create({
		data: {
			name: name.trim(),
			description: description?.trim() || '',
			categoryId: categoryId ? +categoryId : null,
			needsInventoryNumber: needsInventoryNumber === true,
			stockQuantity: Math.max(0, +stockQuantity || 0)
		},
		include: itemInclude
	})
	res.status(201).json(item)
})

//@desc     Update item
//@route    PUT /api/items/:id
//@access   Private
export const putItem = asyncHandler(async (req, res) => {
	const { name, categoryId, needsInventoryNumber, stockQuantity, description } = req.body

	const existingItem = await prisma.item.findUnique({
		where: { id: +req.params.id }
	})

	if (!existingItem) {
		res.status(404)
		throw new Error('Item not found')
	}

	if (
		categoryId !== undefined &&
		categoryId !== null &&
		+categoryId !== existingItem.categoryId
	) {
		const category = await prisma.itemCategory.findUnique({
			where: { id: +categoryId }
		})

		if (!category) {
			res.status(400)
			throw new Error('Category not found')
		}
	}

	const item = await prisma.item.update({
		where: { id: existingItem.id },
		data: {
			name: name?.trim() ?? existingItem.name,
			description:
				description === undefined
					? existingItem.description
					: description?.trim() || '',
			categoryId:
				categoryId === undefined
					? existingItem.categoryId
					: categoryId === null
						? null
						: +categoryId,
			needsInventoryNumber:
				needsInventoryNumber === undefined
					? existingItem.needsInventoryNumber
					: needsInventoryNumber === true,
			stockQuantity:
				stockQuantity === undefined
					? existingItem.stockQuantity
					: Math.max(0, +stockQuantity || 0)
		},
		include: itemInclude
	})
	res.json(item)
})

//@desc     Delete item
//@route    DELETE /api/items/:id
//@access   Private
export const deleteItem = asyncHandler(async (req, res) => {
	try {
		const item = await prisma.item.delete({
			where: { id: +req.params.id }
		})
		res.json({
			message: 'Item deleted',
			deletedItem: item
		})
	} catch (error) {
		if (error.code === 'P2003') {
			res.status(400)
			throw new Error('Нельзя удалить товар, у него есть экземпляры в учёте')
		}
		res.status(404)
		throw new Error('Item not found')
	}
})
