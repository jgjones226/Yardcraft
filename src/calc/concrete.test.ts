import { describe, expect, it } from 'vitest'
import {
  applyWaste,
  bagsNeeded,
  calculateJob,
  columnCubicFeet,
  cubicFeetToYards,
  footingCubicFeet,
  gravelTakeoff,
  meshTakeoff,
  planTruckloads,
  rebarGridLinearFeet,
  rebarSticks,
  roundUpToQuarterYard,
  slabCubicFeet,
  slabSquareFeet,
  stairsCubicFeet,
  stairsSquareFeet,
} from './concrete'
import { createEmptyEstimate, createId } from '../defaults'
import type { ColumnSection, FootingSection, SlabSection, StairsSection } from '../types'

function slab(partial: Partial<SlabSection> = {}): SlabSection {
  return {
    id: createId(),
    kind: 'slab',
    label: 'Slab',
    lengthFt: 24,
    widthFt: 24,
    thicknessIn: 4,
    thickenedEdge: false,
    edgeWidthIn: 12,
    edgeDepthIn: 12,
    ...partial,
  }
}

describe('slab and driveway math', () => {
  it('computes a 24×24 garage slab at 4 inches', () => {
    const section = slab()
    expect(slabSquareFeet(section)).toBe(576)
    expect(slabCubicFeet(section)).toBe(192)
    expect(cubicFeetToYards(192)).toBeCloseTo(7.111111, 5)
  })

  it('computes a 20×40 driveway at 5 inches', () => {
    const section = slab({ lengthFt: 20, widthFt: 40, thicknessIn: 5 })
    expect(slabSquareFeet(section)).toBe(800)
    expect(slabCubicFeet(section)).toBeCloseTo(333.333333, 5)
    expect(cubicFeetToYards(slabCubicFeet(section))).toBeCloseTo(12.345679, 5)
  })

  it('computes a 12×16 patio at 4 inches', () => {
    const section = slab({ lengthFt: 12, widthFt: 16, thicknessIn: 4 })
    expect(slabSquareFeet(section)).toBe(192)
    expect(slabCubicFeet(section)).toBe(64)
    expect(cubicFeetToYards(64)).toBeCloseTo(2.370370, 5)
  })

  it('adds thickened-edge volume without double-counting corners', () => {
    const section = slab({ thickenedEdge: true, edgeWidthIn: 12, edgeDepthIn: 12 })
    // Perimeter after corner correction: 2*(24+24) - 4*1 = 92 ft
    // Extra depth: 8 in = 2/3 ft; extra volume = 92 * 1 * 2/3
    expect(slabCubicFeet(section)).toBeCloseTo(192 + 92 * (2 / 3), 6)
  })
})

describe('footings, columns, and stairs', () => {
  it('computes a 36 ft footing 12 in wide by 16 in deep', () => {
    const section: FootingSection = {
      id: 'f1',
      kind: 'footing',
      label: 'Footing',
      lengthFt: 36,
      widthIn: 12,
      heightIn: 16,
    }
    expect(footingCubicFeet(section)).toBe(48)
    expect(cubicFeetToYards(48)).toBeCloseTo(1.777778, 5)
  })

  it('computes sonotube volume from diameter, depth, and quantity', () => {
    const section: ColumnSection = {
      id: 'c1',
      kind: 'column',
      label: 'Posts',
      diameterIn: 12,
      depthFt: 4,
      quantity: 4,
    }
    expect(columnCubicFeet(section)).toBeCloseTo(Math.PI * 0.5 * 0.5 * 4 * 4, 8)
  })

  it('computes solid stair volume with the stacked-step formula', () => {
    const section: StairsSection = {
      id: 's1',
      kind: 'stairs',
      label: 'Stairs',
      steps: 4,
      riseIn: 7,
      runIn: 11,
      widthIn: 36,
      platformDepthIn: 0,
    }
    const expected = 3 * (11 / 12) * (7 / 12) * ((4 * 5) / 2)
    expect(stairsCubicFeet(section)).toBeCloseTo(expected, 8)
    expect(stairsSquareFeet(section)).toBeCloseTo(4 * 3 * (11 / 12), 8)
  })

  it('adds a landing at full stair rise', () => {
    const section: StairsSection = {
      id: 's2',
      kind: 'stairs',
      label: 'Stairs',
      steps: 4,
      riseIn: 7,
      runIn: 11,
      widthIn: 36,
      platformDepthIn: 48,
    }
    const stair = 3 * (11 / 12) * (7 / 12) * 10
    const landing = 3 * 4 * ((4 * 7) / 12)
    expect(stairsCubicFeet(section)).toBeCloseTo(stair + landing, 8)
    expect(stairsSquareFeet(section)).toBeCloseTo(4 * 3 * (11 / 12) + 12, 8)
  })
})

describe('waste, ordering, trucks, and bags', () => {
  it('applies waste and rounds the order up to a quarter yard', () => {
    const exact = cubicFeetToYards(192)
    const withWaste = applyWaste(exact, 10)
    expect(withWaste).toBeCloseTo(7.822222, 5)
    expect(roundUpToQuarterYard(withWaste)).toBe(8)
    expect(roundUpToQuarterYard(7.25)).toBe(7.25)
    expect(roundUpToQuarterYard(7.01)).toBe(7.25)
    expect(roundUpToQuarterYard(0)).toBe(0)
  })

  it('plans truckloads and flags a short final load under 4 yards', () => {
    expect(planTruckloads(8, 10)).toMatchObject({
      fullTrucks: 0,
      finalLoadYd: 8,
      trips: 1,
      shortLoad: false,
    })
    expect(planTruckloads(3.5, 10)).toMatchObject({
      fullTrucks: 0,
      finalLoadYd: 3.5,
      shortLoad: true,
    })
    expect(planTruckloads(14, 10)).toMatchObject({
      fullTrucks: 1,
      finalLoadYd: 4,
      trips: 2,
      shortLoad: false,
    })
    expect(planTruckloads(13.75, 10)).toMatchObject({
      fullTrucks: 1,
      finalLoadYd: 3.75,
      shortLoad: true,
    })
    expect(planTruckloads(20, 10)).toMatchObject({
      fullTrucks: 2,
      finalLoadYd: 10,
      trips: 2,
      shortLoad: false,
    })
  })

  it('converts waste-adjusted volume into 60 lb and 80 lb bags', () => {
    expect(bagsNeeded(192, 0.6)).toBe(320)
    expect(bagsNeeded(192, 0.45)).toBe(427)
    expect(bagsNeeded(0, 0.6)).toBe(0)
  })
})

describe('reinforcement and sub-base', () => {
  it('computes a #4 grid at 18 in OC for a 24×24 slab', () => {
    const linearFeet = rebarGridLinearFeet(24, 24, 18)
    expect(linearFeet).toBe(816)
    expect(rebarSticks(linearFeet)).toBe(41)
  })

  it('computes mesh sheets and rolls with 10% overlap', () => {
    const mesh = meshTakeoff(576)
    expect(mesh.sheets5x10).toBe(Math.ceil((576 * 1.1) / 50))
    expect(mesh.rolls5x150).toBe(1)
  })

  it('computes gravel cubic yards and tons at 4 inches', () => {
    const gravel = gravelTakeoff(576, 4)
    expect(gravel.cubicYards).toBeCloseTo(192 / 27, 8)
    expect(gravel.tons).toBeCloseTo((192 / 27) * 1.4, 8)
  })
})

describe('full job rollup', () => {
  it('rolls a garage slab into order quantity, bags, and cost', () => {
    const estimate = createEmptyEstimate()
    estimate.sections = [slab()]
    estimate.costs.laborMode = 'sqft'
    estimate.costs.laborRatePerSqFt = 2
    estimate.costs.marginPercent = 10
    estimate.costs.taxPercent = 5
    estimate.costs.pumpFee = 100
    estimate.costs.materialsCost = 200

    const totals = calculateJob(estimate)
    expect(totals.squareFeet).toBe(576)
    expect(totals.cubicYards).toBeCloseTo(7.111111, 5)
    expect(totals.orderCubicYards).toBe(8)
    expect(totals.bags80).toBe(bagsNeeded(192 * 1.1, 0.6))
    expect(totals.trucks.shortLoad).toBe(false)
    expect(totals.costs.readyMix).toBe(8 * 165)
    expect(totals.costs.labor).toBe(1152)
    expect(totals.costs.shortLoad).toBe(0)
    const subtotal = 8 * 165 + 100 + 200 + 1152
    expect(totals.costs.subtotal).toBe(subtotal)
    expect(totals.costs.grandTotal).toBeCloseTo(subtotal * 1.1 * 1.05, 6)
  })

  it('adds a short-load fee when the last truck is under 4 yards', () => {
    const estimate = createEmptyEstimate()
    estimate.sections = [slab({ lengthFt: 12, widthFt: 16, thicknessIn: 4 })]
    estimate.costs.shortLoadFee = 175
    const totals = calculateJob(estimate)
    expect(totals.orderCubicYards).toBe(2.75)
    expect(totals.trucks.shortLoad).toBe(true)
    expect(totals.costs.shortLoad).toBe(175)
  })
})
