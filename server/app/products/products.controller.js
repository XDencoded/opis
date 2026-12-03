import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

const productInclude = {
	Category: true,
	_count: {
		select: { Items: true }
	}
}

//@desc     Get all products
//@route    GET /api/products
//@access   Private
export const getProducts = asyncHandler(async (req, res) => {
	const products = await prisma.product.findMany({
		orderBy: { id: 'asc' },
		include: productInclude
	})
	res.json(products)
})

//@desc     Create product
//@route    POST /api/products
//@access   Private
export const createProduct = asyncHandler(async (req, res) => {
	const { name, categoryId, quantity } = req.body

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

	const count = Math.max(1, Math.min(+quantity || 1, 500))

	try {
		const product = await prisma.$transaction(async tx => {
			const created = await tx.product.create({
				data: {
					name: name.trim(),
					categoryId: +categoryId
				}
			})

			if (count > 1) {
				await tx.item.createMany({
					data: Array.from({ length: count }, () => ({ productId: created.id }))
				})
			} else {
				await tx.item.create({
					data: { productId: created.id }
				})
			}

			return tx.product.findUnique({
				where: { id: created.id },
				include: productInclude
			})
		})
		res.status(201).json(product)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Товар с таким названием уже есть в этой категории')
		}
		throw error
	}
})

//@desc     Update product
//@route    PUT /api/products/:id
//@access   Private
export const putProduct = asyncHandler(async (req, res) => {
	const { name, categoryId } = req.body

	const existingProduct = await prisma.product.findUnique({
		where: { id: +req.params.id }
	})

	if (!existingProduct) {
		res.status(404)
		throw new Error('Product not found')
	}

	if (categoryId && +categoryId !== existingProduct.categoryId) {
		const category = await prisma.category.findUnique({
			where: { id: +categoryId }
		})

		if (!category) {
			res.status(400)
			throw new Error('Category not found')
		}
	}

	try {
		const product = await prisma.product.update({
			where: { id: existingProduct.id },
			data: {
				name: name?.trim() ?? existingProduct.name,
				categoryId: categoryId ? +categoryId : existingProduct.categoryId
			},
			include: productInclude
		})
		res.json(product)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Товар с таким названием уже есть в этой категории')
		}
		throw error
	}
})

//@desc     Delete product
//@route    DELETE /api/products/:id
//@access   Private
export const deleteProduct = asyncHandler(async (req, res) => {
	try {
		const product = await prisma.product.delete({
			where: { id: +req.params.id }
		})
		res.json({
			message: 'Product deleted',
			deletedProduct: product
		})
	} catch (error) {
		res.status(404)
		throw new Error('Product not found')
	}
})
