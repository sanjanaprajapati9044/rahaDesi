import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.resolve(__dirname, '../data')
const USERS_FILE = path.join(DATA_DIR, 'users.json')

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2))
  }
}

export function readFallbackUsers() {
  ensureStore()
  const raw = fs.readFileSync(USERS_FILE, 'utf8')
  return JSON.parse(raw)
}

export function writeFallbackUsers(users) {
  ensureStore()
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2))
}
