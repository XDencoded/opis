import express from 'express'

import {
	getPositions,
	createPosition,
	putPosition,
	deletePosition
} from './positions.controller.js'

const router = express.Router()

router.route('/').get(getPositions).post(createPosition)
router.route('/:id').put(putPosition).delete(deletePosition)

export default router
