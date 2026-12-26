export function notFound(req, res) {
  res.status(404).json({ message: `Not found: ${req.originalUrl}` })
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  console.error(err)
  if (err.code === 11000) {
    const msg = err.keyPattern?.slug
      ? 'A product with this slug already exists.'
      : 'Duplicate record already exists.'
    return res.status(409).json({ message: msg })
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'Invalid image format or file size (max 5 MB).' })
  }
  const status = err.status || 500
  res.status(status).json({ message: status === 500 ? 'Something went wrong.' : err.message })
}
