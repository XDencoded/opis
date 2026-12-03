import express from 'express'

import {
	getItems,
	getItem,
	createItem,
	createItemsBulk,
	putItem,
	deleteItem
} from './items.controller.js'

const router = express.Router()

router.route('/').get(getItems).post(createItem)
router.route('/bulk').post(createItemsBulk)
router
	.route('/:id')
	.get(getItem)
	.put(putItem)
	.delete(deleteItem)

export default router
