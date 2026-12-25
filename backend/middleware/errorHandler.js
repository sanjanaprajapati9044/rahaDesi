export function notFound(req, res) {
  res.status(404).json({ message: `Not found: ${req.originalUrl}` })
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  console.error(err)
  if (err.code === 11000) return res.status(409).json({ message: 'A product with this slug already exists.' })
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Image must be 5 MB or smaller.' })
  const status = err.status || 500
  res.status(status).json({ message: status === 500 ? 'Something went wrong.' : err.message })
}
