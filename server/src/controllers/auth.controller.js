import bcrypt from 'bcryptjs'
import { User } from '../models/user.model.js'
import { ApiError } from '../utils/ApiError.js'
import { signToken } from '../utils/token.js'

export async function register(req, res) { const { name, email, password } = req.body; if (await User.exists({ email })) throw new ApiError(409, 'Email is already registered'); const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) }); res.status(201).json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email }, token: signToken(user) } }) }
export async function login(req, res) { const { email, password } = req.body; const user = await User.findOne({ email }); if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new ApiError(401, 'Invalid email or password'); res.json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email }, token: signToken(user) } }) }
export function me(req, res) { res.json({ success: true, data: { user: req.user } }) }
