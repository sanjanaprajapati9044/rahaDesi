import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.resolve(__dirname, '../data')
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json')

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
}

export function readFallbackReviews() {
  try {
    if (!fs.existsSync(REVIEWS_FILE)) return []
    const parsed = JSON.parse(fs.readFileSync(REVIEWS_FILE, 'utf8'))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function writeFallbackReviews(reviews) {
  ensureDataDir()
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(reviews, null, 2), 'utf8')
}
