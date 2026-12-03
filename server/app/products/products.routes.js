import express from 'express'

import {
	getProducts,
	createProduct,
	putProduct,
	deleteProduct
} from './products.controller.js'

const router = express.Router()

router.route('/').get(getProducts).post(createProduct)
router
	.route('/:id')
	.put(putProduct)
	.delete(deleteProduct)

export default router
