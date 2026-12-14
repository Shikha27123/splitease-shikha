import mongoose from 'mongoose'
import { env } from './env.js'

let connectionPromise

export async function connectDatabase() {
  if (!env.DB_URL) throw new Error('DB_URL is missing. Create server/.env and add your MongoDB Atlas connection string.')
  if (mongoose.connection.readyState === 1) return mongoose.connection
  if (connectionPromise) return connectionPromise
  mongoose.connection.on('connected', () => console.log('MongoDB connected'))
  mongoose.connection.on('error', (error) => console.error('MongoDB error:', error.message))
  connectionPromise = mongoose.connect(env.DB_URL, { authSource: 'admin', serverSelectionTimeoutMS: 5000 }).catch((error) => {
    connectionPromise = undefined
    throw error
  })
  return connectionPromise
}
