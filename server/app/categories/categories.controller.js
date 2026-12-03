import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

//@desc     Get all categories
//@route    GET /api/categories
//@access   Private
export const getCategories = asyncHandler(async (req, res) => {
	const categories = await prisma.category.findMany({
		orderBy: { id: 'asc' },
		include: {
			_count: {
				select: { Products: true }
			}
		}
	})
	res.json(categories)
})

//@desc     Create category
//@route    POST /api/categories
//@access   Private
export const createCategory = asyncHandler(async (req, res) => {
	const { name } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	try {
		const category = await prisma.category.create({
			data: { name }
		})
		res.status(201).json(category)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Category with this name already exists')
		}
		throw error
	}
})

//@desc     Update category
//@route    PUT /api/categories/:id
//@access   Private
export const putCategory = asyncHandler(async (req, res) => {
	const { name } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	try {
		const category = await prisma.category.update({
			where: { id: +req.params.id },
			data: { name }
		})
		res.json(category)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Category with this name already exists')
		}
		res.status(404)
		throw new Error('Category not found')
	}
})

//@desc     Delete category
//@route    DELETE /api/categories/:id
//@access   Private
export const deleteCategory = asyncHandler(async (req, res) => {
	try {
		const category = await prisma.category.delete({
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
