import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

const positionInclude = {
	_count: {
		select: { Employees: true }
	}
}

//@desc     Get all positions
//@route    GET /api/positions
//@access   Private
export const getPositions = asyncHandler(async (req, res) => {
	const positions = await prisma.position.findMany({
		orderBy: { id: 'asc' },
		include: positionInclude
	})
	res.json(positions)
})

//@desc     Create position
//@route    POST /api/positions
//@access   Private
export const createPosition = asyncHandler(async (req, res) => {
	const { name } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	try {
		const position = await prisma.position.create({
			data: { name },
			include: positionInclude
		})
		res.status(201).json(position)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Должность с таким названием уже существует')
		}
		throw error
	}
})

//@desc     Update position
//@route    PUT /api/positions/:id
//@access   Private
export const putPosition = asyncHandler(async (req, res) => {
	const { name } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	try {
		const position = await prisma.position.update({
			where: { id: +req.params.id },
			data: { name },
			include: positionInclude
		})
		res.json(position)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Должность с таким названием уже существует')
		}
		res.status(404)
		throw new Error('Position not found')
	}
})

//@desc     Delete position
//@route    DELETE /api/positions/:id
//@access   Private
export const deletePosition = asyncHandler(async (req, res) => {
	try {
		const position = await prisma.position.delete({
			where: { id: +req.params.id }
		})
		res.json({
			message: 'Position deleted',
			deletedPosition: position
		})
	} catch (error) {
		if (error.code === 'P2003') {
			res.status(400)
			throw new Error('Нельзя удалить должность, она назначена сотрудникам')
		}
		res.status(404)
		throw new Error('Position not found')
	}
})
