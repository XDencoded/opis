import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

const itemInclude = {
	Product: {
		include: { Category: true }
	},
	Worker: true,
	Responsible: true
}

async function resolveProduct(req, res, { productId, productName, categoryId }) {
	if (productId) {
		const product = await prisma.product.findUnique({
			where: { id: +productId }
		})

		if (!product) {
			res.status(400)
			throw new Error('Product not found')
		}

		return product
	}

	if (productName && categoryId) {
		const category = await prisma.category.findUnique({
			where: { id: +categoryId }
		})

		if (!category) {
			res.status(400)
			throw new Error('Category not found')
		}

		const product = await prisma.product.upsert({
			where: {
				name_categoryId: {
					name: productName.trim(),
					categoryId: +categoryId
				}
			},
			update: {},
			create: {
				name: productName.trim(),
				categoryId: +categoryId
			}
		})

		return product
	}

	res.status(400)
	throw new Error('productId or (productName and categoryId) is required')
}

async function assertWorkerExists(res, workerId) {
	if (!workerId) return
	const worker = await prisma.worker.findUnique({
		where: { id: +workerId }
	})

	if (!worker) {
		res.status(400)
		throw new Error('Worker not found')
	}
}

async function assertSkuFree(res, sku, exceptId) {
	if (!sku || !sku.trim()) return
	const duplicate = await prisma.item.findFirst({
		where: {
			...(exceptId !== undefined ? { id: { not: exceptId } } : {}),
			sku: { equals: sku.trim(), mode: 'insensitive' }
		}
	})

	if (duplicate) {
		res.status(400)
		throw new Error(`Товар с артикулом «${sku.trim()}» уже существует`)
	}
}

async function assertHolderFree(res, productId, workerId, exceptId) {
	if (!workerId) return
	const duplicate = await prisma.item.findFirst({
		where: {
			...(exceptId !== undefined ? { id: { not: exceptId } } : {}),
			productId: +productId,
			workerId: +workerId
		}
	})

	if (duplicate) {
		res.status(400)
		throw new Error('Этот товар уже закреплён за этим сотрудником')
	}
}

//@desc     Get all items
//@route    GET /api/items
//@access   Private
export const getItems = asyncHandler(async (req, res) => {
	const items = await prisma.item.findMany({
		orderBy: { id: 'asc' },
		include: itemInclude
	})
	res.json(items)
})

//@desc     Get item
//@route    GET /api/items/:id
//@access   Private
export const getItem = asyncHandler(async (req, res) => {
	const item = await prisma.item.findUnique({
		where: { id: +req.params.id },
		include: itemInclude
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
	const { productId, productName, categoryId, sku, comment, workerId, responsibleId, isOff } =
		req.body

	const product = await resolveProduct(req, res, { productId, productName, categoryId })
	await assertWorkerExists(res, workerId)
	await assertWorkerExists(res, responsibleId)
	await assertSkuFree(res, sku)
	await assertHolderFree(res, product.id, workerId)

	const item = await prisma.item.create({
		data: {
			productId: product.id,
			sku: sku?.trim() ?? '',
			comment: comment ?? '',
			workerId: workerId ? +workerId : null,
			responsibleId: responsibleId ? +responsibleId : null,
			isOff: isOff === true
		},
		include: itemInclude
	})
	res.status(201).json(item)
})

//@desc     Create many identical items at once
//@route    POST /api/items/bulk
//@access   Private
export const createItemsBulk = asyncHandler(async (req, res) => {
	const {
		productId,
		productName,
		categoryId,
		quantity,
		sku,
		comment,
		workerId,
		responsibleId,
		isOff
	} = req.body

	const count = Math.max(1, Math.min(+quantity || 1, 500))
	const product = await resolveProduct(req, res, { productId, productName, categoryId })
	await assertWorkerExists(res, workerId)
	await assertWorkerExists(res, responsibleId)

	if (count === 1) {
		await assertSkuFree(res, sku)
		await assertHolderFree(res, product.id, workerId)
	}

	const created = []

	for (let i = 0; i < count; i++) {
		created.push(
			await prisma.item.create({
				data: {
					productId: product.id,
					sku: count === 1 ? (sku?.trim() ?? '') : '',
					comment: comment ?? '',
					workerId: workerId ? +workerId : null,
					responsibleId: responsibleId ? +responsibleId : null,
					isOff: isOff === true
				},
				include: itemInclude
			})
		)
	}

	res.status(201).json(created)
})

//@desc     Update item
//@route    PUT /api/items/:id
//@access   Private
export const putItem = asyncHandler(async (req, res) => {
	const { productId, sku, comment, workerId, responsibleId, isOff } = req.body

	const existingItem = await prisma.item.findUnique({
		where: { id: +req.params.id }
	})

	if (!existingItem) {
		res.status(404)
		throw new Error('Item not found')
	}

	const newProductId =
		productId !== undefined && productId !== null
			? (await resolveProduct(req, res, { productId })).id
			: existingItem.productId
	const newSku = (sku ?? existingItem.sku).trim()
	const newWorkerId =
		workerId === undefined
			? existingItem.workerId
			: workerId === null
				? null
				: +workerId
	const newResponsibleId =
		responsibleId === undefined
			? existingItem.responsibleId
			: responsibleId === null
				? null
				: +responsibleId

	await assertWorkerExists(res, newWorkerId)
	await assertWorkerExists(res, newResponsibleId)
	await assertSkuFree(res, newSku, existingItem.id)
	await assertHolderFree(res, newProductId, newWorkerId, existingItem.id)

	const item = await prisma.item.update({
		where: { id: existingItem.id },
		data: {
			productId: newProductId,
			sku: newSku,
			comment: comment ?? existingItem.comment,
			workerId: newWorkerId,
			responsibleId: newResponsibleId,
			isOff: isOff === undefined ? existingItem.isOff : isOff === true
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
		res.status(404)
		throw new Error('Item not found')
	}
})
