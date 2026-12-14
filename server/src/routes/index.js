import { Router } from 'express'
import authRoutes from './auth.routes.js'
import transactionRoutes from './transaction.routes.js'
import groupRoutes from './group.routes.js'

const router = Router()
router.get('/health', (req, res) => res.json({ success: true, message: 'SplitEasy API is running' }))
router.use('/auth', authRoutes)
router.use('/groups', groupRoutes)
router.use('/', transactionRoutes)
export default router
