import 'dotenv/config'
import { z } from 'zod'

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  DB_URL: z.string().optional(),
  JWT_SECRET: z.string().min(10).default('development-only-change-this-secret'),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
})

export const env = schema.parse(process.env)
