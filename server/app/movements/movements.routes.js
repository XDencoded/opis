import express from 'express'

import { getMovements } from './movements.controller.js'

const router = express.Router()

router.route('/').get(getMovements)

export default router
