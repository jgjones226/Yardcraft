import { createEmptyEstimate, createId, defaultQuote } from './defaults'
import type { Estimate } from './types'

const ESTIMATES_KEY = 'yardcraft.estimates.v1'
const ACTIVE_KEY = 'yardcraft.active.v1'
const BRAND_KEY = 'yardcraft.brand.v1'

export interface BrandMemory {
  companyName: string
  companyPhone: string
  companyEmail: string
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function loadEstimates(): Estimate[] {
  const items = readJson<Estimate[]>(ESTIMATES_KEY, [])
  return Array.isArray(items) ? items : []
}

export function saveEstimates(estimates: Estimate[]): void {
  writeJson(ESTIMATES_KEY, estimates)
}

export function loadActiveEstimate(): Estimate {
  const active = readJson<Estimate | null>(ACTIVE_KEY, null)
  if (active && active.id && Array.isArray(active.sections)) {
    return {
      ...createEmptyEstimate(),
      ...active,
      costs: { ...createEmptyEstimate().costs, ...active.costs },
      quote: { ...defaultQuote(), ...active.quote },
    }
  }
  const branded = applyBrand(createEmptyEstimate(), loadBrand())
  return branded
}

export function saveActiveEstimate(estimate: Estimate): void {
  writeJson(ACTIVE_KEY, estimate)
}

export function loadBrand(): BrandMemory {
  return readJson<BrandMemory>(BRAND_KEY, {
    companyName: '',
    companyPhone: '',
    companyEmail: '',
  })
}

export function saveBrand(brand: BrandMemory): void {
  writeJson(BRAND_KEY, brand)
}

export function applyBrand(estimate: Estimate, brand: BrandMemory): Estimate {
  return {
    ...estimate,
    quote: {
      ...estimate.quote,
      companyName: estimate.quote.companyName || brand.companyName,
      companyPhone: estimate.quote.companyPhone || brand.companyPhone,
      companyEmail: estimate.quote.companyEmail || brand.companyEmail,
    },
  }
}

export function upsertEstimate(list: Estimate[], estimate: Estimate): Estimate[] {
  const next = { ...estimate, updatedAt: new Date().toISOString() }
  const index = list.findIndex((item) => item.id === next.id)
  if (index === -1) return [next, ...list]
  const copy = list.slice()
  copy[index] = next
  return copy
}

export function duplicateEstimate(estimate: Estimate): Estimate {
  return {
    ...structuredClone(estimate),
    id: createId(),
    name: `${estimate.name} (copy)`,
    updatedAt: new Date().toISOString(),
  }
}
