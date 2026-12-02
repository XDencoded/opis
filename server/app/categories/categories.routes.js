import express from 'express'

import {
	getCategories,
	createCategory,
	putCategory,
	deleteCategory
} from './categories.controller.js'

const router = express.Router()

router.route('/').get(getCategories).post(createCategory)
router.route('/:id').put(putCategory).delete(deleteCategory)

export default router
