import 'dotenv/config'
import 'colors'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { prisma } from './app/prisma.js'
import { errorHandler, notFound } from './app/middleware/error.middleware.js'
import departmentRoutes from './app/departments/departments.routes.js'
import employeeRoutes from './app/employees/employees.routes.js'
import positionRoutes from './app/positions/positions.routes.js'
import categoryRoutes from './app/categories/categories.routes.js'
import itemRoutes from './app/items/items.routes.js'
import unitRoutes from './app/units/units.routes.js'
import kitRoutes from './app/kits/kits.routes.js'
import movementRoutes from './app/movements/movements.routes.js'


const app = express()

async function main() {
	if (process.env.NODE_ENV === 'development') app.use(morgan('dev'))
	
	app.use(cors())
	app.use(express.json())

	app.use('/api/departments', departmentRoutes)
	app.use('/api/employees', employeeRoutes)
	app.use('/api/positions', positionRoutes)
	app.use('/api/categories', categoryRoutes)
	app.use('/api/items', itemRoutes)
	app.use('/api/units', unitRoutes)
	app.use('/api/kits', kitRoutes)
	app.use('/api/movements', movementRoutes)

	app.use(notFound)
	app.use(errorHandler)

	const PORT = process.env.PORT || 5050

	app.listen(
		PORT,
		console.log(
			`🚀 Server running in ${process.env.NODE_ENV} mode on port: ${PORT}`.blue
				.bold
		)
	)
}
main()
	.then(async () => {
		await prisma.$disconnect()
	})
	.catch(async e => {
		console.error(e)
		await prisma.$disconnect
		process.exit(1)
	})
