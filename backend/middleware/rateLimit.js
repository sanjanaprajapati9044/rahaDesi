export function rateLimit({ windowMs, max }) {
  const hits = new Map()

  return (req, res, next) => {
    const now = Date.now()
    const key = req.ip
    const entry = hits.get(key)

    if (!entry || now - entry.start > windowMs) {
      hits.set(key, { start: now, count: 1 })
      if (hits.size > 10_000) hits.clear()
      return next()
    }

    entry.count += 1
    if (entry.count > max) {
      return res.status(429).json({ message: 'Too many requests. Please try again in a minute.' })
    }
    next()
  }
}
