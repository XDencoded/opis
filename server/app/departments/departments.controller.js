import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

//@desc     Get all departments
//@route    GET /api/departments
//@access   Private
export const getDepartments = asyncHandler(async (req, res) => {
	const departments = await prisma.department.findMany({
		orderBy: { id: 'asc' },
		include: {
			_count: {
				select: { Workers: true }
			}
		}
	})
	res.json(departments)
})

//@desc     Get department with workers
//@route    GET /api/departments/:id
//@access   Private
export const getDepartment = asyncHandler(async (req, res) => {
	const department = await prisma.department.findUnique({
		where: { id: +req.params.id },
		include: {
			Workers: {
				orderBy: { id: 'asc' }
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
			data: { name }
		})
		res.status(201).json(department)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Department with this name already exists')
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
			data: { name }
		})
		res.json(department)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Department with this name already exists')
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
		res.status(404)
		throw new Error('Department not found')
	}
})

//@desc     Get workers of department
//@route    GET /api/departments/:id/workers
//@access   Private
export const getWorkers = asyncHandler(async (req, res) => {
	const department = await prisma.department.findUnique({
		where: { id: +req.params.id },
		include: {
			Workers: {
				orderBy: { id: 'asc' },
				include: {
					Post: true
				}
			}
		}
	})

	if (!department) {
		res.status(404)
		throw new Error('Department not found')
	}

	res.json(department.Workers)
})

//@desc     Create worker in department
//@route    POST /api/departments/:id/workers
//@access   Private
export const createWorker = asyncHandler(async (req, res) => {
	const { firstName, lastName, patronymic, postId, isChief } = req.body

	if (!firstName || !lastName) {
		res.status(400)
		throw new Error('firstName and lastName are required')
	}

	const department = await prisma.department.findUnique({
		where: { id: +req.params.id }
	})

	if (!department) {
		res.status(404)
		throw new Error('Department not found')
	}

	if (postId) {
		const post = await prisma.post.findUnique({
			where: { id: +postId }
		})

		if (!post) {
			res.status(400)
			throw new Error('Post not found')
		}
	}

	const worker = await prisma.worker.create({
		data: {
			firstName,
			lastName,
			patronymic: patronymic ?? '',
			isChief: isChief === true,
			postId: postId ? +postId : null,
			departmentId: +req.params.id
		},
		include: {
			Post: true
		}
	})
	res.status(201).json(worker)
})

//@desc     Update worker
//@route    PUT /api/departments/:id/workers/:workerId
//@access   Private
export const putWorker = asyncHandler(async (req, res) => {
	const { firstName, lastName, patronymic, postId, isChief } = req.body

	const worker = await prisma.worker.findUnique({
		where: { id: +req.params.workerId }
	})

	if (!worker || worker.departmentId !== +req.params.id) {
		res.status(404)
		throw new Error('Worker not found in this department')
	}

	if (
		postId !== undefined &&
		postId !== null &&
		postId !== worker.postId
	) {
		const post = await prisma.post.findUnique({
			where: { id: +postId }
		})

		if (!post) {
			res.status(400)
			throw new Error('Post not found')
		}
	}

	const updatedWorker = await prisma.worker.update({
		where: { id: worker.id },
		data: {
			firstName: firstName ?? worker.firstName,
			lastName: lastName ?? worker.lastName,
			patronymic: patronymic ?? worker.patronymic,
			isChief: isChief === undefined ? worker.isChief : isChief === true,
			postId:
				postId === undefined
					? worker.postId
					: postId === null
						? null
						: +postId
		},
		include: {
			Post: true
		}
	})
	res.json(updatedWorker)
})

//@desc     Delete worker
//@route    DELETE /api/departments/:id/workers/:workerId
//@access   Private
export const deleteWorker = asyncHandler(async (req, res) => {
	const worker = await prisma.worker.findUnique({
		where: { id: +req.params.workerId }
	})

	if (!worker || worker.departmentId !== +req.params.id) {
		res.status(404)
		throw new Error('Worker not found in this department')
	}

	await prisma.worker.delete({
		where: { id: worker.id }
	})
	res.json({
		message: 'Worker deleted',
		deletedWorker: worker
	})
})
