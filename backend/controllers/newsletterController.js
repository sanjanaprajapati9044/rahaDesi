import Subscriber from '../models/Subscriber.js'
import { isDBConnected } from '../config/db.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function subscribe(req, res) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' })
  }

  if (!isDBConnected()) {
    return res.status(503).json({ message: 'Newsletter signups open soon. Please try again later.' })
  }

  const existing = await Subscriber.findOne({ email }).lean()
  if (existing) return res.json({ message: 'You are already subscribed. धन्यवाद!' })

  await Subscriber.create({ email })
  res.status(201).json({ message: 'धन्यवाद! You are subscribed to RAHA DESI updates.' })
}
