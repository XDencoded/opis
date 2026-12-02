import express from 'express'

import {
	getPosts,
	createPost,
	putPost,
	deletePost
} from './posts.controller.js'

const router = express.Router()

router.route('/').get(getPosts).post(createPost)
router.route('/:id').put(putPost).delete(deletePost)

export default router
