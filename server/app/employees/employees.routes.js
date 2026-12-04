import express from 'express'

import {
	getEmployees,
	createEmployee,
	putEmployee,
	deleteEmployee
} from './employees.controller.js'

const router = express.Router()

router.route('/').get(getEmployees).post(createEmployee)
router.route('/:id').put(putEmployee).delete(deleteEmployee)

export default router
