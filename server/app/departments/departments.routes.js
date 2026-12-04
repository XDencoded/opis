import express from 'express'

import {
	getDepartments,
	getDepartment,
	createDepartment,
	putDepartment,
	deleteDepartment
} from './departments.controller.js'

const router = express.Router()

router.route('/').get(getDepartments).post(createDepartment)
router
	.route('/:id')
	.get(getDepartment)
	.put(putDepartment)
	.delete(deleteDepartment)

export default router
