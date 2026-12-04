import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

const categoryInclude = {
	_count: {
		select: { Units: true }
	}
}

//@desc     Get all item categories
//@route    GET /api/categories
//@access   Private
export const getCategories = asyncHandler(async (req, res) => {
	const categories = await prisma.itemCategory.findMany({
		orderBy: { id: 'asc' },
		include: categoryInclude
	})
	res.json(categories)
})

//@desc     Create item category
//@route    POST /api/categories
//@access   Private
export const createCategory = asyncHandler(async (req, res) => {
	const { name } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	try {
		const category = await prisma.itemCategory.create({
			data: { name },
			include: categoryInclude
		})
		res.status(201).json(category)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Категория с таким названием уже существует')
		}
		throw error
	}
})

//@desc     Update item category
//@route    PUT /api/categories/:id
//@access   Private
export const putCategory = asyncHandler(async (req, res) => {
	const { name } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	try {
		const category = await prisma.itemCategory.update({
			where: { id: +req.params.id },
			data: { name },
			include: categoryInclude
		})
		res.json(category)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Категория с таким названием уже существует')
		}
		res.status(404)
		throw new Error('Category not found')
	}
})

//@desc     Delete item category
//@route    DELETE /api/categories/:id
//@access   Private
export const deleteCategory = asyncHandler(async (req, res) => {
	try {
		const category = await prisma.itemCategory.delete({
			where: { id: +req.params.id }
		})
		res.json({
			message: 'Category deleted',
			deletedCategory: category
		})
	} catch (error) {
		res.status(404)
		throw new Error('Category not found')
	}
})
