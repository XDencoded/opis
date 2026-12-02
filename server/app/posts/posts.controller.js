import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

//@desc     Get all posts
//@route    GET /api/posts
//@access   Public
export const getPosts = asyncHandler(async (req, res) => {
	const posts = await prisma.post.findMany({
		orderBy: { id: 'asc' },
		include: {
			_count: {
				select: { Workers: true }
			}
		}
	})
	res.json(posts)
})

//@desc     Create post
//@route    POST /api/posts
//@access   Public
export const createPost = asyncHandler(async (req, res) => {
	const { name } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	try {
		const post = await prisma.post.create({
			data: { name }
		})
		res.status(201).json(post)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Post with this name already exists')
		}
		throw error
	}
})

//@desc     Update post
//@route    PUT /api/posts/:id
//@access   Public
export const putPost = asyncHandler(async (req, res) => {
	const { name } = req.body

	if (!name) {
		res.status(400)
		throw new Error('Name is required')
	}

	try {
		const post = await prisma.post.update({
			where: { id: +req.params.id },
			data: { name }
		})
		res.json(post)
	} catch (error) {
		if (error.code === 'P2002') {
			res.status(400)
			throw new Error('Post with this name already exists')
		}
		res.status(404)
		throw new Error('Post not found')
	}
})

//@desc     Delete post
//@route    DELETE /api/posts/:id
//@access   Public
export const deletePost = asyncHandler(async (req, res) => {
	try {
		const post = await prisma.post.delete({
			where: { id: +req.params.id }
		})
		res.json({
			message: 'Post deleted',
			deletedPost: post
		})
	} catch (error) {
		res.status(404)
		throw new Error('Post not found')
	}
})
