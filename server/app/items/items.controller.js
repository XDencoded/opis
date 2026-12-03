import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

//@desc     Get all items with category and worker
//@route    GET /api/items
//@access   Private
export const getItems = asyncHandler(async (req, res) => {
	const items = await prisma.item.findMany({
		orderBy: { id: 'asc' },
		include: {
			Category: true,
			Worker: true
		}
	})
	res.json(items)
})

//@desc     Get item
//@route    GET /api/items/:id
//@access   Private
export const getItem = asyncHandler(async (req, res) => {
	const item = await prisma.item.findUnique({
		where: { id: +req.params.id },
		include: {
			Category: true,
			Worker: true
		}
	})

	if (!item) {
		res.status(404)
		throw new Error('Item not found')
	}

	res.json(item)
})

//@desc     Create item
//@route    POST /api/items
//@access   Private
export const createItem = asyncHandler(async (req, res) => {
	const { name, sku, description, categoryId, workerId, isOff } = req.body

	if (!name || !categoryId) {
		res.status(400)
		throw new Error('Name and categoryId are required')
	}

	const category = await prisma.category.findUnique({
		where: { id: +categoryId }
	})

	if (!category) {
		res.status(400)
		throw new Error('Category not found')
	}

	if (workerId) {
		const worker = await prisma.worker.findUnique({
			where: { id: +workerId }
		})

		if (!worker) {
			res.status(400)
			throw new Error('Worker not found')
		}
	}

	const duplicate = await prisma.item.findFirst({
		where: {
			name: { equals: name.trim(), mode: 'insensitive' },
			workerId: workerId ? +workerId : null
		}
	})

	if (duplicate) {
		res.status(400)
		throw new Error(`Товар «${name.trim()}» уже закреплён за этим сотрудником`)
	}

	if (sku && sku.trim()) {
		const skuDuplicate = await prisma.item.findFirst({
			where: { sku: { equals: sku.trim(), mode: 'insensitive' } }
		})

		if (skuDuplicate) {
			res.status(400)
			throw new Error(`Товар с артикулом «${sku.trim()}» уже существует`)
		}
	}

	const item = await prisma.item.create({
		data: {
			name,
			sku: sku ?? '',
			description: description ?? '',
			categoryId: +categoryId,
			workerId: workerId ? +workerId : null,
			isOff: isOff === true
		},
		include: {
			Category: true,
			Worker: true
		}
	})
	res.status(201).json(item)
})

//@desc     Update item
//@route    PUT /api/items/:id
//@access   Private
export const putItem = asyncHandler(async (req, res) => {
	const { name, sku, description, categoryId, workerId, isOff } = req.body

	const existingItem = await prisma.item.findUnique({
		where: { id: +req.params.id }
	})

	if (!existingItem) {
		res.status(404)
		throw new Error('Item not found')
	}

	if (categoryId && +categoryId !== existingItem.categoryId) {
		const category = await prisma.category.findUnique({
			where: { id: +categoryId }
		})

		if (!category) {
			res.status(400)
			throw new Error('Category not found')
		}
	}

	if (
		workerId !== undefined &&
		workerId !== null &&
		+workerId !== existingItem.workerId
	) {
		const worker = await prisma.worker.findUnique({
			where: { id: +workerId }
		})

		if (!worker) {
			res.status(400)
			throw new Error('Worker not found')
		}
	}

	const newName = (name ?? existingItem.name).trim()
	const newSku = (sku ?? existingItem.sku).trim()
	const newWorkerId =
		workerId === undefined
			? existingItem.workerId
			: workerId === null
				? null
				: +workerId

	const duplicate = await prisma.item.findFirst({
		where: {
			id: { not: existingItem.id },
			name: { equals: newName, mode: 'insensitive' },
			workerId: newWorkerId === null ? { equals: null } : newWorkerId
		}
	})

	if (duplicate) {
		res.status(400)
		throw new Error(`Товар «${newName}» уже закреплён за этим сотрудником`)
	}

	if (newSku) {
		const skuDuplicate = await prisma.item.findFirst({
			where: {
				id: { not: existingItem.id },
				sku: { equals: newSku, mode: 'insensitive' }
			}
		})

		if (skuDuplicate) {
			res.status(400)
			throw new Error(`Товар с артикулом «${newSku}» уже существует`)
		}
	}

	const item = await prisma.item.update({
		where: { id: existingItem.id },
		data: {
			name: name ?? existingItem.name,
			sku: sku ?? existingItem.sku,
			description: description ?? existingItem.description,
			categoryId: categoryId ? +categoryId : existingItem.categoryId,
			workerId:
				workerId === undefined
					? existingItem.workerId
					: workerId === null
						? null
						: +workerId,
			isOff: isOff === undefined ? existingItem.isOff : isOff === true
		},
		include: {
			Category: true,
			Worker: true
		}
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
		res.status(404)
		throw new Error('Item not found')
	}
})
