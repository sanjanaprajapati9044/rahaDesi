import jwt from 'jsonwebtoken'

const getJwtSecret = () => process.env.JWT_SECRET || 'raha-desi-dev-secret-change-me'

export function getAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || 'admin@rahadesi.com').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'admin123',
    name: 'RAHA DESI Admin',
  }
}

export function signAdminToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' })
}

export function signUserToken(payload) {
  return jwt.sign({ ...payload, role: 'customer' }, getJwtSecret(), { expiresIn: '30d' })
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''

  if (!token) {
    return res.status(401).json({ message: 'Admin authentication required.' })
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret())
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Insufficient permissions.' })
    }
    req.admin = decoded
    next()
  } catch {
    return res.status(401).json({ message: 'Session expired or invalid. Please sign in again.' })
  }
}

export function requireUser(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''

  if (!token) {
    return res.status(401).json({ message: 'Please sign in to continue.' })
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret())
    if (decoded.role !== 'customer' || !decoded.userId) {
      return res.status(401).json({ message: 'Invalid user session.' })
    }
    req.user = decoded
    next()
  } catch {
    return res.status(401).json({ message: 'Session expired. Please sign in again.' })
  }
}
