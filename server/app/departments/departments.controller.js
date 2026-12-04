import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

const departmentInclude = {
	_count: {
		select: { Employees: true }
	}
}

//@desc     Get all departments
//@route    GET /api/departments
//@access   Private
export const getDepartments = asyncHandler(async (req, res) => {
	const departments = await prisma.department.findMany({
		orderBy: { id: 'asc' },
		include: departmentInclude
	})
	res.json(departments)
})

//@desc     Get department
//@route    GET /api/departments/:id
//@access   Private
export const getDepartment = asyncHandler(async (req, res) => {
	const department = await prisma.department.findUnique({
		where: { id: +req.params.id },
		include: {
			Employees: {
				orderBy: { id: 'asc' },
				include: { Position: true }
			}
		}
	})

	if (!department) {
		res.status(404)
		throw new Error('Department not found')
	}

	res.json(department)
})

//@desc     Create department
//@route    POST /api/departments
//@access   Private
export const createDepartment = asyncHandler(async (req, res) => {
	const { name } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	try {
		const department = await prisma.department.create({
			data: { name },
			include: departmentInclude
		})
		res.status(201).json(department)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Отдел с таким названием уже существует')
		}
		throw error
	}
})

//@desc     Update department
//@route    PUT /api/departments/:id
//@access   Private
export const putDepartment = asyncHandler(async (req, res) => {
	const { name } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	try {
		const department = await prisma.department.update({
			where: { id: +req.params.id },
			data: { name },
			include: departmentInclude
		})
		res.json(department)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Отдел с таким названием уже существует')
		}
		res.status(404)
		throw new Error('Department not found')
	}
})

//@desc     Delete department
//@route    DELETE /api/departments/:id
//@access   Private
export const deleteDepartment = asyncHandler(async (req, res) => {
	try {
		const department = await prisma.department.delete({
			where: { id: +req.params.id }
		})
		res.json({
			message: 'Department deleted',
			deletedDepartment: department
		})
	} catch (error) {
		if (error.code === 'P2003') {
			res.status(400)
			throw new Error('Нельзя удалить отдел, в нём есть сотрудники')
		}
		res.status(404)
		throw new Error('Department not found')
	}
})
