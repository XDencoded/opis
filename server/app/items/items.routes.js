import express from 'express'

import {
	getItems,
	createItem,
	putItem,
	deleteItem
} from './items.controller.js'

const router = express.Router()

router.route('/').get(getItems).post(createItem)
router.route('/:id').put(putItem).delete(deleteItem)

export default router
