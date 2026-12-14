import { app } from './app.js'
import { connectDatabase } from './config/db.js'
import { env } from './config/env.js'

try {
  await connectDatabase()
  app.listen(env.PORT, () => console.log(`SplitEasy API listening on http://localhost:${env.PORT}`))
} catch (error) {
  console.error(`Startup failed: ${error.message}`)
  process.exitCode = 1
}
