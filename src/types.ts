export type SectionKind = 'slab' | 'footing' | 'column' | 'stairs'

export type WastePreset = 5 | 10 | 15 | 'custom'

export type RebarSpacing = 12 | 16 | 18 | 24

export type LaborMode = 'sqft' | 'flat'

export interface SlabSection {
  id: string
  kind: 'slab'
  label: string
  lengthFt: number
  widthFt: number
  thicknessIn: number
  thickenedEdge: boolean
  edgeWidthIn: number
  edgeDepthIn: number
}

export interface FootingSection {
  id: string
  kind: 'footing'
  label: string
  lengthFt: number
  heightIn: number
  widthIn: number
}

export interface ColumnSection {
  id: string
  kind: 'column'
  label: string
  diameterIn: number
  depthFt: number
  quantity: number
}

export interface StairsSection {
  id: string
  kind: 'stairs'
  label: string
  steps: number
  riseIn: number
  runIn: number
  widthIn: number
  platformDepthIn: number
}

export type JobSection = SlabSection | FootingSection | ColumnSection | StairsSection

export interface CostInputs {
  readyMixPerYard: number
  shortLoadFee: number
  pumpFee: number
  materialsCost: number
  laborMode: LaborMode
  laborRatePerSqFt: number
  laborFlat: number
  marginPercent: number
  taxPercent: number
}

export interface QuoteDetails {
  companyName: string
  companyPhone: string
  companyEmail: string
  customerName: string
  jobAddress: string
  quoteDate: string
  validDays: number
  terms: string
}

export interface Estimate {
  id: string
  name: string
  updatedAt: string
  sections: JobSection[]
  wastePreset: WastePreset
  customWastePercent: number
  truckCapacityYd: number
  rebarSpacingIn: RebarSpacing
  gravelDepthIn: number
  costs: CostInputs
  quote: QuoteDetails
}

export interface SectionTakeoff {
  id: string
  kind: SectionKind
  label: string
  squareFeet: number
  cubicFeet: number
  planSquareFeet: number
  meshSquareFeet: number
  gravelSquareFeet: number
  rebarLinearFeet: number
}

export interface TruckPlan {
  capacityYd: number
  fullTrucks: number
  finalLoadYd: number
  trips: number
  shortLoad: boolean
}

export interface RebarTakeoff {
  spacingIn: RebarSpacing
  linearFeet: number
  sticks20ft: number
}

export interface MeshTakeoff {
  squareFeet: number
  sheets5x10: number
  rolls5x150: number
}

export interface GravelTakeoff {
  depthIn: number
  cubicYards: number
  tons: number
}

export interface CostBreakdown {
  readyMix: number
  shortLoad: number
  pump: number
  materials: number
  labor: number
  subtotal: number
  margin: number
  taxable: number
  tax: number
  grandTotal: number
}

export interface JobTotals {
  sections: SectionTakeoff[]
  squareFeet: number
  cubicFeet: number
  cubicYards: number
  wastePercent: number
  cubicFeetWithWaste: number
  cubicYardsWithWaste: number
  orderCubicYards: number
  trucks: TruckPlan
  bags60: number
  bags80: number
  rebar: RebarTakeoff
  mesh: MeshTakeoff
  gravel: GravelTakeoff
  costs: CostBreakdown
}
