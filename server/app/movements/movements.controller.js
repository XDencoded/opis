import asyncHandler from 'express-async-handler'
import { prisma } from '../prisma.js'

//@desc     Get movement journal
//@route    GET /api/movements
//@access   Private
export const getMovements = asyncHandler(async (req, res) => {
	const movements = await prisma.movement.findMany({
		orderBy: { movedAt: 'desc' },
		take: 200,
		include: {
			Unit: {
				include: { Item: true }
			},
			Employee: true
		}
	})
	res.json(movements)
})
