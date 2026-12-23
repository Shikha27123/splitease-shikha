gitimport cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env.js'
import { connectDatabase } from './config/db.js'
import routes from './routes/index.js'
import { errorMiddleware } from './middlewares/error.middleware.js'

export const app = express()
app.use(helmet())
app.use(cors({ origin: env.CLIENT_URL }))
app.use(express.json())
app.use(morgan('dev'))
app.use(async (req, res, next) => {
  try {
    await connectDatabase()
    next()
  } catch (error) {
    next(error)
  }
})
app.get('/', (req, res) => res.json({ name: 'SplitEasy API', docs: '/api/health' }))
app.use('/api', routes)
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }))
app.use(errorMiddleware)

// Vercel's Express runtime expects the deployed app as the default export.
export default app
