import 'dotenv/config'
import { z } from 'zod'

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  DB_URL: z.string().optional(),
  JWT_SECRET: z.string().min(10).optional(),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
})

const parsed = schema.parse(process.env)
const jwtSecret = parsed.JWT_SECRET || (process.env.NODE_ENV === 'production' ? undefined : 'development-only-change-this-secret')
if (!jwtSecret) throw new Error('JWT_SECRET is required in production')

export const env = { ...parsed, JWT_SECRET: jwtSecret }
