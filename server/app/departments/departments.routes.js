import express from 'express'

import {
	getDepartments,
	getDepartment,
	createDepartment,
	putDepartment,
	deleteDepartment,
	getWorkers,
	createWorker,
	putWorker,
	deleteWorker
} from './departments.controller.js'

const router = express.Router()

router.route('/').get(getDepartments).post(createDepartment)
router
	.route('/:id')
	.get(getDepartment)
	.put(putDepartment)
	.delete(deleteDepartment)
router.route('/:id/workers').get(getWorkers).post(createWorker)
router
	.route('/:id/workers/:workerId')
	.put(putWorker)
	.delete(deleteWorker)

export default router
