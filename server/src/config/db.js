import mongoose from 'mongoose'
import { env } from './env.js'

export async function connectDatabase() {
  if (!env.DB_URL) throw new Error('DB_URL is missing. Create server/.env and add your MongoDB Atlas connection string.')
  mongoose.connection.on('connected', () => console.log('MongoDB connected'))
  mongoose.connection.on('error', (error) => console.error('MongoDB error:', error.message))
  return mongoose.connect(env.DB_URL, { authSource: 'admin', serverSelectionTimeoutMS: 5000 })
}
