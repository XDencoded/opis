import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

const employeeInclude = {
	Position: true,
	Department: true
}

//@desc     Get all employees
//@route    GET /api/employees
//@access   Private
export const getEmployees = asyncHandler(async (req, res) => {
	const filters = {}
	if (req.query.departmentId) filters.departmentId = +req.query.departmentId

	const employees = await prisma.employee.findMany({
		where: filters,
		orderBy: { id: 'asc' },
		include: employeeInclude
	})
	res.json(employees)
})

//@desc     Create employee
//@route    POST /api/employees
//@access   Private
export const createEmployee = asyncHandler(async (req, res) => {
	const { lastName, firstName, middleName, positionId, departmentId, isHead } = req.body

	if (!lastName || !firstName) {
		res.status(400)
		throw new Error('lastName and firstName are required')
	}

	if (!positionId) {
		res.status(400)
		throw new Error('positionId is required')
	}

	const position = await prisma.position.findUnique({
		where: { id: +positionId }
	})

	if (!position) {
		res.status(400)
		throw new Error('Position not found')
	}

	if (departmentId) {
		const department = await prisma.department.findUnique({
			where: { id: +departmentId }
		})

		if (!department) {
			res.status(400)
			throw new Error('Department not found')
		}
	}

	const employee = await prisma.employee.create({
		data: {
			lastName,
			firstName,
			middleName: middleName?.trim() || null,
			positionId: +positionId,
			departmentId: departmentId ? +departmentId : null,
			isHead: isHead === true
		},
		include: employeeInclude
	})
	res.status(201).json(employee)
})

//@desc     Update employee
//@route    PUT /api/employees/:id
//@access   Private
export const putEmployee = asyncHandler(async (req, res) => {
	const { lastName, firstName, middleName, positionId, departmentId, isHead } = req.body

	const employee = await prisma.employee.findUnique({
		where: { id: +req.params.id }
	})

	if (!employee) {
		res.status(404)
		throw new Error('Employee not found')
	}

	if (positionId !== undefined && +positionId !== employee.positionId) {
		const position = await prisma.position.findUnique({
			where: { id: +positionId }
		})

		if (!position) {
			res.status(400)
			throw new Error('Position not found')
		}
	}

	if (
		departmentId !== undefined &&
		departmentId !== null &&
		+departmentId !== employee.departmentId
	) {
		const department = await prisma.department.findUnique({
			where: { id: +departmentId }
		})

		if (!department) {
			res.status(400)
			throw new Error('Department not found')
		}
	}

	const updated = await prisma.employee.update({
		where: { id: employee.id },
		data: {
			lastName: lastName ?? employee.lastName,
			firstName: firstName ?? employee.firstName,
			middleName:
				middleName === undefined ? employee.middleName : middleName?.trim() || null,
			positionId: positionId !== undefined ? +positionId : employee.positionId,
			departmentId:
				departmentId === undefined
					? employee.departmentId
					: departmentId === null
						? null
						: +departmentId,
			isHead: isHead === undefined ? employee.isHead : isHead === true
		},
		include: employeeInclude
	})
	res.json(updated)
})

//@desc     Delete employee
//@route    DELETE /api/employees/:id
//@access   Private
export const deleteEmployee = asyncHandler(async (req, res) => {
	try {
		const employee = await prisma.employee.delete({
			where: { id: +req.params.id }
		})
		res.json({
			message: 'Employee deleted',
			deletedEmployee: employee
		})
	} catch (error) {
		res.status(404)
		throw new Error('Employee not found')
	}
})
