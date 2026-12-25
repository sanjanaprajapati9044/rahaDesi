import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { productData } from './productData.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.resolve(__dirname, '../data')
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json')

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(PRODUCTS_FILE)) {
    const seeded = productData.map((p, index) => ({
      _id: p.slug,
      ...p,
      createdAt: new Date(Date.now() + index).toISOString(),
      updatedAt: new Date(Date.now() + index).toISOString(),
    }))
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(seeded, null, 2))
  }
}

export function readFallbackProducts() {
  ensureStore()
  const raw = fs.readFileSync(PRODUCTS_FILE, 'utf8')
  return JSON.parse(raw)
}

export function writeFallbackProducts(products) {
  ensureStore()
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2))
}
