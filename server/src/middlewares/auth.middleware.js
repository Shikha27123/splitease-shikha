import { ApiError } from '../utils/ApiError.js'
import { verifyToken } from '../utils/token.js'
import { User } from '../models/user.model.js'

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization
    if (!header?.startsWith('Bearer ')) throw new ApiError(401, 'Authentication token is required')
    const payload = verifyToken(header.slice(7))
    req.user = await User.findById(payload.sub).select('-passwordHash')
    if (!req.user) throw new ApiError(401, 'User not found')
    next()
  } catch (error) { next(error instanceof ApiError ? error : new ApiError(401, 'Invalid or expired token')) }
}
