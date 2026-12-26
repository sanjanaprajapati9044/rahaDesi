import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { heroSlideSeedData } from './heroSlideData.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.resolve(__dirname, '../data')
const SLIDES_FILE = path.join(DATA_DIR, 'heroSlides.json')

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(SLIDES_FILE)) {
    const now = Date.now()
    const seeded = heroSlideSeedData.map((slide, index) => ({
      _id: `slide-${index + 1}`,
      ...slide,
      createdAt: new Date(now + index * 10).toISOString(),
      updatedAt: new Date(now + index * 10).toISOString(),
    }))
    fs.writeFileSync(SLIDES_FILE, JSON.stringify(seeded, null, 2))
  }
}

export function readFallbackHeroSlides() {
  ensureStore()
  const raw = fs.readFileSync(SLIDES_FILE, 'utf8')
  const list = JSON.parse(raw)
  return list.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
}

export function writeFallbackHeroSlides(slides) {
  ensureStore()
  fs.writeFileSync(SLIDES_FILE, JSON.stringify(slides, null, 2))
}
