import express from 'express'

import {
	getKits,
	createKit,
	addComponent,
	removeComponent,
	deleteKit
} from './kits.controller.js'

const router = express.Router()

router.route('/').get(getKits).post(createKit)
router.route('/:id').delete(deleteKit)
router.route('/:id/components').post(addComponent)
router.route('/:id/components/:unitId').delete(removeComponent)

export default router
