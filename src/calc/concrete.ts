import type {
  ColumnSection,
  CostBreakdown,
  CostInputs,
  Estimate,
  FootingSection,
  GravelTakeoff,
  JobSection,
  JobTotals,
  MeshTakeoff,
  RebarSpacing,
  RebarTakeoff,
  SectionTakeoff,
  SlabSection,
  StairsSection,
  TruckPlan,
  WastePreset,
} from '../types'

export const CUBIC_FEET_PER_YARD = 27
export const BAG_60_YIELD_CUFT = 0.45
export const BAG_80_YIELD_CUFT = 0.6
export const GRAVEL_TONS_PER_CUBIC_YARD = 1.4
export const MESH_SHEET_SQFT = 50
export const MESH_ROLL_SQFT = 750
export const MESH_WASTE_FACTOR = 1.1
export const REBAR_STICK_FT = 20
export const SHORT_LOAD_THRESHOLD_YD = 4
export const DEFAULT_TRUCK_CAPACITY_YD = 10

const EPS = 1e-9

export function inchesToFeet(inches: number): number {
  return inches / 12
}

export function cubicFeetToYards(cubicFeet: number): number {
  return cubicFeet / CUBIC_FEET_PER_YARD
}

export function wastePercentOf(preset: WastePreset, customWastePercent: number): number {
  if (preset === 'custom') {
    return Math.max(0, customWastePercent)
  }
  return preset
}

export function applyWaste(cubicYards: number, wastePercent: number): number {
  return cubicYards * (1 + Math.max(0, wastePercent) / 100)
}

/** Round a yardage up to the next quarter yard. Exact quarters stay unchanged. */
export function roundUpToQuarterYard(cubicYards: number): number {
  if (cubicYards <= 0) return 0
  return Math.ceil(cubicYards * 4 - EPS) / 4
}

export function bagsNeeded(cubicFeet: number, yieldPerBag: number): number {
  if (cubicFeet <= 0 || yieldPerBag <= 0) return 0
  return Math.ceil(cubicFeet / yieldPerBag - EPS)
}

export function planTruckloads(orderCubicYards: number, capacityYd: number): TruckPlan {
  const capacity = capacityYd > 0 ? capacityYd : DEFAULT_TRUCK_CAPACITY_YD
  if (orderCubicYards <= 0) {
    return {
      capacityYd: capacity,
      fullTrucks: 0,
      finalLoadYd: 0,
      trips: 0,
      shortLoad: false,
    }
  }

  const trips = Math.ceil(orderCubicYards / capacity - EPS)
  const remainder = orderCubicYards % capacity
  const exactMultiple = remainder < EPS || Math.abs(remainder - capacity) < EPS
  const finalLoadYd = exactMultiple ? capacity : remainder
  const fullTrucks = exactMultiple ? trips : trips - 1

  return {
    capacityYd: capacity,
    fullTrucks,
    finalLoadYd,
    trips,
    shortLoad: finalLoadYd > 0 && finalLoadYd < SHORT_LOAD_THRESHOLD_YD,
  }
}

export function slabSquareFeet(section: SlabSection): number {
  return Math.max(0, section.lengthFt) * Math.max(0, section.widthFt)
}

export function slabCubicFeet(section: SlabSection): number {
  const length = Math.max(0, section.lengthFt)
  const width = Math.max(0, section.widthFt)
  const thicknessFt = inchesToFeet(Math.max(0, section.thicknessIn))
  const slab = length * width * thicknessFt

  if (!section.thickenedEdge) return slab

  const edgeWidthFt = inchesToFeet(Math.max(0, section.edgeWidthIn))
  const extraDepthFt = inchesToFeet(
    Math.max(0, section.edgeDepthIn - section.thicknessIn),
  )
  const perimeterFt = Math.max(0, 2 * (length + width) - 4 * edgeWidthFt)
  return slab + perimeterFt * edgeWidthFt * extraDepthFt
}

export function footingSquareFeet(section: FootingSection): number {
  return Math.max(0, section.lengthFt) * inchesToFeet(Math.max(0, section.widthIn))
}

export function footingCubicFeet(section: FootingSection): number {
  return (
    Math.max(0, section.lengthFt) *
    inchesToFeet(Math.max(0, section.heightIn)) *
    inchesToFeet(Math.max(0, section.widthIn))
  )
}

export function columnSquareFeet(section: ColumnSection): number {
  const radiusFt = inchesToFeet(Math.max(0, section.diameterIn)) / 2
  return Math.PI * radiusFt * radiusFt * Math.max(0, section.quantity)
}

export function columnCubicFeet(section: ColumnSection): number {
  return columnSquareFeet(section) * Math.max(0, section.depthFt)
}

export function stairsSquareFeet(section: StairsSection): number {
  const widthFt = inchesToFeet(Math.max(0, section.widthIn))
  const runFt = inchesToFeet(Math.max(0, section.runIn))
  const steps = Math.max(0, section.steps)
  const treads = steps * widthFt * runFt
  const platform =
    section.platformDepthIn > 0
      ? widthFt * inchesToFeet(section.platformDepthIn)
      : 0
  return treads + platform
}

/**
 * Solid concrete stair volume: each step is a stacked prism, so step i is
 * i rises tall. Volume = width × run × rise × n(n+1)/2, plus an optional
 * landing at the top whose height equals total rise.
 */
export function stairsCubicFeet(section: StairsSection): number {
  const widthFt = inchesToFeet(Math.max(0, section.widthIn))
  const runFt = inchesToFeet(Math.max(0, section.runIn))
  const riseFt = inchesToFeet(Math.max(0, section.riseIn))
  const steps = Math.max(0, Math.floor(section.steps))
  const stairVolume = widthFt * runFt * riseFt * ((steps * (steps + 1)) / 2)
  const platformVolume =
    section.platformDepthIn > 0
      ? widthFt * inchesToFeet(section.platformDepthIn) * (steps * riseFt)
      : 0
  return stairVolume + platformVolume
}

export function rebarGridLinearFeet(
  lengthFt: number,
  widthFt: number,
  spacingIn: RebarSpacing,
): number {
  const length = Math.max(0, lengthFt)
  const width = Math.max(0, widthFt)
  if (length === 0 || width === 0 || spacingIn <= 0) return 0

  const barsAlongLength = Math.floor((width * 12) / spacingIn) + 1
  const barsAlongWidth = Math.floor((length * 12) / spacingIn) + 1
  return barsAlongLength * length + barsAlongWidth * width
}

export function rebarSticks(linearFeet: number): number {
  if (linearFeet <= 0) return 0
  return Math.ceil(linearFeet / REBAR_STICK_FT - EPS)
}

function sectionRebarLinearFeet(section: JobSection, spacingIn: RebarSpacing): number {
  switch (section.kind) {
    case 'slab':
      return rebarGridLinearFeet(section.lengthFt, section.widthFt, spacingIn)
    case 'footing':
      return Math.max(0, section.lengthFt) * 2
    case 'column':
      return Math.max(0, section.depthFt) * 4 * Math.max(0, section.quantity)
    case 'stairs': {
      const widthFt = inchesToFeet(Math.max(0, section.widthIn))
      const runFt = inchesToFeet(Math.max(0, section.runIn))
      const lengthFt =
        Math.max(0, section.steps) * runFt +
        (section.platformDepthIn > 0 ? inchesToFeet(section.platformDepthIn) : 0)
      return rebarGridLinearFeet(lengthFt, widthFt, spacingIn)
    }
  }
}

export function takeoffSection(section: JobSection, spacingIn: RebarSpacing): SectionTakeoff {
  switch (section.kind) {
    case 'slab': {
      const squareFeet = slabSquareFeet(section)
      return {
        id: section.id,
        kind: section.kind,
        label: section.label,
        squareFeet,
        cubicFeet: slabCubicFeet(section),
        planSquareFeet: squareFeet,
        meshSquareFeet: squareFeet,
        gravelSquareFeet: squareFeet,
        rebarLinearFeet: sectionRebarLinearFeet(section, spacingIn),
      }
    }
    case 'footing': {
      const squareFeet = footingSquareFeet(section)
      return {
        id: section.id,
        kind: section.kind,
        label: section.label,
        squareFeet,
        cubicFeet: footingCubicFeet(section),
        planSquareFeet: squareFeet,
        meshSquareFeet: 0,
        gravelSquareFeet: squareFeet,
        rebarLinearFeet: sectionRebarLinearFeet(section, spacingIn),
      }
    }
    case 'column': {
      const squareFeet = columnSquareFeet(section)
      return {
        id: section.id,
        kind: section.kind,
        label: section.label,
        squareFeet,
        cubicFeet: columnCubicFeet(section),
        planSquareFeet: squareFeet,
        meshSquareFeet: 0,
        gravelSquareFeet: squareFeet,
        rebarLinearFeet: sectionRebarLinearFeet(section, spacingIn),
      }
    }
    case 'stairs': {
      const squareFeet = stairsSquareFeet(section)
      return {
        id: section.id,
        kind: section.kind,
        label: section.label,
        squareFeet,
        cubicFeet: stairsCubicFeet(section),
        planSquareFeet: squareFeet,
        meshSquareFeet: squareFeet,
        gravelSquareFeet: squareFeet,
        rebarLinearFeet: sectionRebarLinearFeet(section, spacingIn),
      }
    }
  }
}

export function meshTakeoff(squareFeet: number): MeshTakeoff {
  const coverage = Math.max(0, squareFeet) * MESH_WASTE_FACTOR
  return {
    squareFeet: Math.max(0, squareFeet),
    sheets5x10: coverage <= 0 ? 0 : Math.ceil(coverage / MESH_SHEET_SQFT - EPS),
    rolls5x150: coverage <= 0 ? 0 : Math.ceil(coverage / MESH_ROLL_SQFT - EPS),
  }
}

export function gravelTakeoff(squareFeet: number, depthIn: number): GravelTakeoff {
  const cubicFeet = Math.max(0, squareFeet) * inchesToFeet(Math.max(0, depthIn))
  const cubicYards = cubicFeetToYards(cubicFeet)
  return {
    depthIn: Math.max(0, depthIn),
    cubicYards,
    tons: cubicYards * GRAVEL_TONS_PER_CUBIC_YARD,
  }
}

export function rebarTakeoff(linearFeet: number, spacingIn: RebarSpacing): RebarTakeoff {
  return {
    spacingIn,
    linearFeet,
    sticks20ft: rebarSticks(linearFeet),
  }
}

export function costBreakdown(
  inputs: CostInputs,
  orderCubicYards: number,
  squareFeet: number,
  shortLoad: boolean,
): CostBreakdown {
  const readyMix = Math.max(0, orderCubicYards) * Math.max(0, inputs.readyMixPerYard)
  const shortLoadCost = shortLoad ? Math.max(0, inputs.shortLoadFee) : 0
  const pump = Math.max(0, inputs.pumpFee)
  const materials = Math.max(0, inputs.materialsCost)
  const labor =
    inputs.laborMode === 'flat'
      ? Math.max(0, inputs.laborFlat)
      : Math.max(0, squareFeet) * Math.max(0, inputs.laborRatePerSqFt)
  const subtotal = readyMix + shortLoadCost + pump + materials + labor
  const margin = subtotal * (Math.max(0, inputs.marginPercent) / 100)
  const taxable = subtotal + margin
  const tax = taxable * (Math.max(0, inputs.taxPercent) / 100)

  return {
    readyMix,
    shortLoad: shortLoadCost,
    pump,
    materials,
    labor,
    subtotal,
    margin,
    taxable,
    tax,
    grandTotal: taxable + tax,
  }
}

export function calculateJob(estimate: Estimate): JobTotals {
  const sections = estimate.sections.map((section) =>
    takeoffSection(section, estimate.rebarSpacingIn),
  )
  const squareFeet = sections.reduce((sum, section) => sum + section.squareFeet, 0)
  const cubicFeet = sections.reduce((sum, section) => sum + section.cubicFeet, 0)
  const cubicYards = cubicFeetToYards(cubicFeet)
  const wastePercent = wastePercentOf(estimate.wastePreset, estimate.customWastePercent)
  const cubicYardsWithWaste = applyWaste(cubicYards, wastePercent)
  const cubicFeetWithWaste = cubicYardsWithWaste * CUBIC_FEET_PER_YARD
  const orderCubicYards = roundUpToQuarterYard(cubicYardsWithWaste)
  const trucks = planTruckloads(orderCubicYards, estimate.truckCapacityYd)
  const meshSqFt = sections.reduce((sum, section) => sum + section.meshSquareFeet, 0)
  const gravelSqFt = sections.reduce((sum, section) => sum + section.gravelSquareFeet, 0)
  const rebarLinearFeet = sections.reduce((sum, section) => sum + section.rebarLinearFeet, 0)

  return {
    sections,
    squareFeet,
    cubicFeet,
    cubicYards,
    wastePercent,
    cubicFeetWithWaste,
    cubicYardsWithWaste,
    orderCubicYards,
    trucks,
    bags60: bagsNeeded(cubicFeetWithWaste, BAG_60_YIELD_CUFT),
    bags80: bagsNeeded(cubicFeetWithWaste, BAG_80_YIELD_CUFT),
    rebar: rebarTakeoff(rebarLinearFeet, estimate.rebarSpacingIn),
    mesh: meshTakeoff(meshSqFt),
    gravel: gravelTakeoff(gravelSqFt, estimate.gravelDepthIn),
    costs: costBreakdown(estimate.costs, orderCubicYards, squareFeet, trucks.shortLoad),
  }
}

export function sectionKindLabel(kind: JobSection['kind']): string {
  switch (kind) {
    case 'slab':
      return 'Slab / Driveway'
    case 'footing':
      return 'Footing / Wall'
    case 'column':
      return 'Column / Sonotube'
    case 'stairs':
      return 'Concrete Stairs'
  }
}
