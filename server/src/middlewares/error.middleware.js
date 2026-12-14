export function errorMiddleware(error, req, res, next) {
  const status = error.statusCode || (error.name === 'ZodError' ? 400 : 500)
  res.status(status).json({ success: false, message: error.message || 'Internal server error', details: error.details || error.issues })
}
