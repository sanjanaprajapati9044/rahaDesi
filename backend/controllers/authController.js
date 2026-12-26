import crypto from 'node:crypto'
import User from '../models/User.js'
import { isDBConnected } from '../config/db.js'
import { signUserToken } from '../middleware/auth.js'
import { readFallbackUsers, writeFallbackUsers } from '../utils/userFallbackStore.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false
  const [salt, keyHex] = storedHash.split(':')
  const keyBuf = Buffer.from(keyHex, 'hex')
  const derivedBuf = crypto.scryptSync(password, salt, 64)
  return keyBuf.length === derivedBuf.length && crypto.timingSafeEqual(keyBuf, derivedBuf)
}

function sanitizeUser(doc) {
  if (!doc) return null
  const { passwordHash: _ignored, __v: _v, ...rest } = doc
  return {
    ...rest,
    _id: String(rest._id),
  }
}

const EDITABLE_FIELDS = [
  'fullName',
  'phone',
  'altPhone',
  'dob',
  'address',
  'landmark',
  'city',
  'state',
  'pincode',
  'deliveryNotes',
  'preferredPayment',
  'preferredLanguage',
  'whatsappUpdates',
  'orderNotifications',
  'offerNotifications',
  'newLaunchNotifications',
]

function pickProfileUpdates(body = {}) {
  const updates = {}
  for (const key of EDITABLE_FIELDS) {
    if (body[key] === undefined) continue
    if (typeof body[key] === 'boolean') updates[key] = body[key]
    else if (typeof body[key] === 'string') updates[key] = body[key].trim()
  }
  return updates
}

export function getAuthConfig(_req, res) {
  res.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  })
}

export async function registerUser(req, res) {
  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : ''
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''

  if (!fullName) return res.status(400).json({ message: 'Full name is required.' })
  if (!email || !EMAIL_PATTERN.test(email)) return res.status(400).json({ message: 'Please enter a valid email.' })
  if (!phone) return res.status(400).json({ message: 'Mobile number is required.' })
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' })

  const passwordHash = hashPassword(password)

  if (isDBConnected()) {
    const existing = await User.findOne({ email }).lean()
    if (existing) return res.status(409).json({ message: 'An account with this email already exists.' })

    const created = await User.create({
      fullName,
      email,
      phone,
      passwordHash,
      authProvider: 'local',
    })
    const safe = sanitizeUser(created.toObject())
    const token = signUserToken({ userId: safe._id, email: safe.email })
    return res.status(201).json({ token, user: safe, isNewUser: true })
  }

  const users = readFallbackUsers()
  if (users.some((u) => u.email === email)) {
    return res.status(409).json({ message: 'An account with this email already exists.' })
  }
  const now = new Date().toISOString()
  const newUser = {
    _id: `user-${Date.now()}`,
    fullName,
    email,
    phone,
    passwordHash,
    googleId: '',
    avatar: '',
    authProvider: 'local',
    altPhone: '',
    dob: '',
    address: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    deliveryNotes: '',
    preferredPayment: 'Cash on Delivery (COD)',
    preferredLanguage: 'Hinglish',
    whatsappUpdates: true,
    orderNotifications: true,
    offerNotifications: true,
    newLaunchNotifications: false,
    createdAt: now,
    updatedAt: now,
  }
  users.push(newUser)
  writeFallbackUsers(users)
  const safe = sanitizeUser(newUser)
  const token = signUserToken({ userId: safe._id, email: safe.email })
  res.status(201).json({ token, user: safe, isNewUser: true })
}

export async function loginUser(req, res) {
  const identifier = typeof req.body?.identifier === 'string'
    ? req.body.identifier.trim().toLowerCase()
    : typeof req.body?.email === 'string'
      ? req.body.email.trim().toLowerCase()
      : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''

  if (!identifier || !password) {
    return res.status(400).json({ message: 'Email/phone and password are required.' })
  }

  let found = null
  if (isDBConnected()) {
    found = await User.findOne({ $or: [{ email: identifier }, { phone: identifier }] }).lean()
  } else {
    found = readFallbackUsers().find(
      (u) => u.email === identifier || (u.phone && u.phone.toLowerCase() === identifier),
    )
  }

  if (!found || !found.passwordHash || !verifyPassword(password, found.passwordHash)) {
    return res.status(401).json({ message: 'Invalid email/phone or password.' })
  }

  const safe = sanitizeUser(found)
  const token = signUserToken({ userId: safe._id, email: safe.email })
  res.json({ token, user: safe })
}

async function verifyGoogleCredential(credential) {
  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`)
  if (!response.ok) return null
  const payload = await response.json()
  const expectedClientId = process.env.GOOGLE_CLIENT_ID
  if (expectedClientId && payload.aud !== expectedClientId) return null
  if (!payload.email || payload.email_verified === 'false') return null
  return {
    googleId: payload.sub,
    email: String(payload.email).toLowerCase(),
    fullName: payload.name || String(payload.email).split('@')[0],
    avatar: payload.picture || '',
  }
}

async function verifyGoogleAccessToken(accessToken) {
  const expectedClientId = process.env.GOOGLE_CLIENT_ID
  if (expectedClientId) {
    const infoRes = await fetch(
      `https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
    )
    if (!infoRes.ok) return null
    const info = await infoRes.json()
    if (info.aud && info.aud !== expectedClientId && info.azp !== expectedClientId) return null
  }

  const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!userRes.ok) return null
  const payload = await userRes.json()
  if (!payload.email || payload.email_verified === false) return null

  return {
    googleId: payload.sub,
    email: String(payload.email).toLowerCase(),
    fullName: payload.name || String(payload.email).split('@')[0],
    avatar: payload.picture || '',
  }
}

export async function googleLoginUser(req, res) {
  const credential = typeof req.body?.credential === 'string' ? req.body.credential.trim() : ''
  const accessToken = typeof req.body?.accessToken === 'string' ? req.body.accessToken.trim() : ''

  if (!credential && !accessToken) {
    return res.status(400).json({ message: 'Google OAuth token is required.' })
  }

  const googleProfile = credential
    ? await verifyGoogleCredential(credential)
    : await verifyGoogleAccessToken(accessToken)

  if (!googleProfile) {
    return res.status(401).json({ message: 'Google authentication failed or token is invalid.' })
  }

  if (isDBConnected()) {
    let user = await User.findOne({ email: googleProfile.email })
    let isNewUser = false
    if (!user) {
      isNewUser = true
      user = await User.create({
        fullName: googleProfile.fullName,
        email: googleProfile.email,
        googleId: googleProfile.googleId,
        avatar: googleProfile.avatar,
        authProvider: 'google',
      })
    } else {
      user.googleId = user.googleId || googleProfile.googleId
      if (googleProfile.avatar && !user.avatar) user.avatar = googleProfile.avatar
      await user.save()
    }
    const safe = sanitizeUser(user.toObject())
    const token = signUserToken({ userId: safe._id, email: safe.email })
    return res.json({ token, user: safe, isNewUser })
  }

  const users = readFallbackUsers()
  let index = users.findIndex((u) => u.email === googleProfile.email)
  const now = new Date().toISOString()
  let isNewUser = false

  if (index === -1) {
    isNewUser = true
    const created = {
      _id: `user-${Date.now()}`,
      fullName: googleProfile.fullName,
      email: googleProfile.email,
      phone: '',
      passwordHash: '',
      googleId: googleProfile.googleId,
      avatar: googleProfile.avatar,
      authProvider: 'google',
      altPhone: '',
      dob: '',
      address: '',
      landmark: '',
      city: '',
      state: '',
      pincode: '',
      deliveryNotes: '',
      preferredPayment: 'Cash on Delivery (COD)',
      preferredLanguage: 'Hinglish',
      whatsappUpdates: true,
      orderNotifications: true,
      offerNotifications: true,
      newLaunchNotifications: false,
      createdAt: now,
      updatedAt: now,
    }
    users.push(created)
    index = users.length - 1
  } else {
    users[index] = {
      ...users[index],
      googleId: users[index].googleId || googleProfile.googleId,
      avatar: users[index].avatar || googleProfile.avatar,
      updatedAt: now,
    }
  }

  writeFallbackUsers(users)
  const safe = sanitizeUser(users[index])
  const token = signUserToken({ userId: safe._id, email: safe.email })
  res.json({ token, user: safe, isNewUser })
}

export async function getCurrentUser(req, res) {
  let found = null
  if (isDBConnected()) {
    found = await User.findById(req.user.userId).lean()
  } else {
    found = readFallbackUsers().find((u) => u._id === req.user.userId)
  }

  if (!found) return res.status(404).json({ message: 'User account not found.' })
  res.json({ user: sanitizeUser(found) })
}

export async function updateCurrentUserProfile(req, res) {
  const updates = pickProfileUpdates(req.body)

  if (isDBConnected()) {
    const updated = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: updates },
      { new: true, runValidators: true },
    ).lean()
    if (!updated) return res.status(404).json({ message: 'User account not found.' })
    return res.json({ user: sanitizeUser(updated) })
  }

  const users = readFallbackUsers()
  const index = users.findIndex((u) => u._id === req.user.userId)
  if (index === -1) return res.status(404).json({ message: 'User account not found.' })

  users[index] = {
    ...users[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  writeFallbackUsers(users)
  res.json({ user: sanitizeUser(users[index]) })
}
