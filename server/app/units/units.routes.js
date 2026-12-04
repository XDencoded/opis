import express from 'express'

import {
	getUnits,
	createUnit,
	putUnit,
	moveUnit,
	deleteUnit
} from './units.controller.js'

const router = express.Router()

router.route('/').get(getUnits).post(createUnit)
router.route('/:id').put(putUnit).delete(deleteUnit)
router.route('/:id/movements').post(moveUnit)

export default router
