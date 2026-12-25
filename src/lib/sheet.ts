import { DEFAULT_CURRENCY, KARAT_SHEET_NAME, SHEET_ID, SHEET_NAME } from '../config'
import type { KaratPrice, Product } from '../types'

interface GvizCell {
  v: string | number | boolean | null
}

interface GvizTable {
  cols: { label: string }[]
  rows: { c: (GvizCell | null)[] }[]
}

const NO_VALUES = ['no', 'false', '0', 'لا']
const YES_VALUES = ['yes', 'true', '1', 'نعم']

function toNumber(value: GvizCell['v'] | undefined): number | null {
  if (typeof value === 'number') return value
  if (typeof value !== 'string') return null
  const parsed = parseFloat(value.replace(/[^\d.-]/g, ''))
  return Number.isNaN(parsed) ? null : parsed
}

function toText(value: GvizCell['v'] | undefined): string {
  return value == null ? '' : String(value).trim()
}

/** Turns a Google Drive share link or raw file ID into a directly loadable image URL. */
export function driveImageUrl(raw: string): string | null {
  const value = raw.trim()
  const match = value.match(/\/d\/([\w-]+)/) ?? value.match(/[?&]id=([\w-]+)/)
  const id = match ? match[1] : /^[\w-]{20,}$/.test(value) ? value : null
  if (!id || id.startsWith('REPLACE')) return null
  return `https://lh3.googleusercontent.com/d/${id}=w1000`
}

function parseGvizJson(text: string): GvizTable {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start === -1 || end === -1) throw new Error('Unexpected response from Google Sheets')
  return JSON.parse(text.substring(start, end + 1)).table as GvizTable
}

type Row = Record<string, GvizCell['v'] | undefined>

function tableRows(table: GvizTable): Row[] {
  const headers = table.cols.map((col) => col.label.trim().toLowerCase().replace(/\s+/g, '_'))
  return table.rows.map((row) => {
    const record: Row = {}
    headers.forEach((header, i) => {
      record[header] = row.c[i]?.v
    })
    return record
  })
}

/** Maps the karat price tab to a sorted list (highest karat first). */
function karatPriceList(rows: Row[]): KaratPrice[] {
  const prices: KaratPrice[] = []
  for (const record of rows) {
    const karat = toNumber(record.karat)
    const pricePerGram = toNumber(record.price_per_gram)
    if (karat != null && pricePerGram != null) prices.push({ karat, pricePerGram })
  }
  return prices.sort((a, b) => b.karat - a.karat)
}

function karatPriceMap(prices: KaratPrice[]): Map<number, number> {
  return new Map(prices.map((p) => [p.karat, p.pricePerGram]))
}

function rowsToProducts(rows: Row[], karatPrices: Map<number, number>): Product[] {
  return rows
    .map((record, index): Product | null => {
      const nameEn = toText(record.name_en)
      const nameAr = toText(record.name_ar)
      if (!nameEn && !nameAr) return null

      const availableRaw = toText(record.available).toLowerCase()
      const featuredRaw = toText(record.featured).toLowerCase()

      // unit price per gram = karat price per gram + item extras
      // total price        = unit price per gram × weight_g
      const karat = toNumber(record.karat)
      const weightG = toNumber(record.weight_g)
      const karatPricePerGram = karat != null ? (karatPrices.get(karat) ?? null) : null
      const extrasPerGram = toNumber(record.extras) ?? 0
      const pricePerGram = karatPricePerGram != null ? karatPricePerGram + extrasPerGram : null
      const price = pricePerGram != null && weightG != null ? pricePerGram * weightG : null

      return {
        id: toText(record.id) || String(index + 1),
        nameAr: nameAr || nameEn,
        nameEn: nameEn || nameAr,
        category: toText(record.category).toLowerCase(),
        karat,
        weightG,
        karatPricePerGram,
        extrasPerGram,
        pricePerGram,
        price,
        currency: toText(record.currency) || DEFAULT_CURRENCY,
        descriptionAr: toText(record.description_ar),
        descriptionEn: toText(record.description_en),
        imageUrl: driveImageUrl(toText(record.image)),
        available: !NO_VALUES.includes(availableRaw),
        featured: YES_VALUES.includes(featuredRaw),
      }
    })
    .filter((product): product is Product => product !== null && product.available)
}

export async function fetchStore(
  signal?: AbortSignal,
): Promise<{ products: Product[]; karatPrices: KaratPrice[] }> {
  if (SHEET_ID.startsWith('REPLACE')) {
    throw new Error('Set SHEET_ID in src/config.ts to your Google Sheet ID')
  }

  const [items, karat] = await Promise.all([
    fetchTableRows(SHEET_NAME, signal),
    fetchTableRows(KARAT_SHEET_NAME, signal),
  ])

  const karatPrices = karatPriceList(karat)
  return { products: rowsToProducts(items, karatPriceMap(karatPrices)), karatPrices }
}

async function fetchTableRows(sheet: string, signal?: AbortSignal): Promise<Row[]> {
  const url =
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq` +
    `?tqx=out:json&headers=1&sheet=${encodeURIComponent(sheet)}`

  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`Failed to load sheet "${sheet}" (HTTP ${response.status})`)

  return tableRows(parseGvizJson(await response.text()))
}
