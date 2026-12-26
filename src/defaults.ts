import type {
  ColumnSection,
  Estimate,
  FootingSection,
  JobSection,
  QuoteDetails,
  SlabSection,
  StairsSection,
} from './types'

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

export const DEFAULT_TERMS =
  'This quote covers the listed concrete quantities, materials, and labor. Final yardage may change with field measurements. Price is valid for the stated period. A deposit is due at acceptance; the balance is due on completion. Customer is responsible for permits, access, and locating private utilities unless noted otherwise.'

export function defaultQuote(): QuoteDetails {
  return {
    companyName: '',
    companyPhone: '',
    companyEmail: '',
    customerName: '',
    jobAddress: '',
    quoteDate: todayIsoDate(),
    validDays: 30,
    terms: DEFAULT_TERMS,
  }
}

export function createEmptyEstimate(): Estimate {
  return {
    id: createId(),
    name: 'New estimate',
    updatedAt: new Date().toISOString(),
    sections: [],
    wastePreset: 10,
    customWastePercent: 10,
    truckCapacityYd: 10,
    rebarSpacingIn: 18,
    gravelDepthIn: 4,
    costs: {
      readyMixPerYard: 165,
      shortLoadFee: 150,
      pumpFee: 0,
      materialsCost: 0,
      laborMode: 'sqft',
      laborRatePerSqFt: 0,
      laborFlat: 0,
      marginPercent: 20,
      taxPercent: 0,
    },
    quote: defaultQuote(),
  }
}

export function createSlab(partial: Partial<SlabSection> = {}): SlabSection {
  return {
    id: createId(),
    kind: 'slab',
    label: 'Slab / Driveway',
    lengthFt: 0,
    widthFt: 0,
    thicknessIn: 4,
    thickenedEdge: false,
    edgeWidthIn: 12,
    edgeDepthIn: 12,
    ...partial,
  }
}

export function createFooting(partial: Partial<FootingSection> = {}): FootingSection {
  return {
    id: createId(),
    kind: 'footing',
    label: 'Footing / Wall',
    lengthFt: 0,
    heightIn: 16,
    widthIn: 12,
    ...partial,
  }
}

export function createColumn(partial: Partial<ColumnSection> = {}): ColumnSection {
  return {
    id: createId(),
    kind: 'column',
    label: 'Columns / Sonotubes',
    diameterIn: 12,
    depthFt: 4,
    quantity: 1,
    ...partial,
  }
}

export function createStairs(partial: Partial<StairsSection> = {}): StairsSection {
  return {
    id: createId(),
    kind: 'stairs',
    label: 'Concrete Stairs',
    steps: 3,
    riseIn: 7,
    runIn: 11,
    widthIn: 36,
    platformDepthIn: 0,
    ...partial,
  }
}

export const PRESETS: { id: string; label: string; section: () => JobSection }[] = [
  {
    id: 'garage',
    label: '24×24 Garage Slab (4")',
    section: () =>
      createSlab({
        label: '24×24 Garage Slab',
        lengthFt: 24,
        widthFt: 24,
        thicknessIn: 4,
      }),
  },
  {
    id: 'driveway',
    label: '20×40 Driveway (5")',
    section: () =>
      createSlab({
        label: '20×40 Driveway',
        lengthFt: 20,
        widthFt: 40,
        thicknessIn: 5,
      }),
  },
  {
    id: 'patio',
    label: '12×16 Patio (4")',
    section: () =>
      createSlab({
        label: '12×16 Patio',
        lengthFt: 12,
        widthFt: 16,
        thicknessIn: 4,
      }),
  },
  {
    id: 'footing',
    label: '36\'×12"×16" Footing',
    section: () =>
      createFooting({
        label: '36\' Footing',
        lengthFt: 36,
        widthIn: 12,
        heightIn: 16,
      }),
  },
]
