import { sectionKindLabel } from './calc/concrete'
import { formatMoney, formatNumber, formatQty } from './format'
import type { Estimate, JobTotals } from './types'

export function buildQuoteText(estimate: Estimate, totals: JobTotals): string {
  const { quote } = estimate
  const lines = [
    `${quote.companyName || 'YardCraft'} — Concrete Quote`,
    quote.companyPhone ? `Phone: ${quote.companyPhone}` : '',
    quote.companyEmail ? `Email: ${quote.companyEmail}` : '',
    '',
    `Customer: ${quote.customerName || '—'}`,
    `Job: ${quote.jobAddress || '—'}`,
    `Date: ${quote.quoteDate}  Valid: ${quote.validDays} days`,
    '',
    'Sections:',
    ...estimate.sections.map((section, index) => {
      const takeoff = totals.sections[index]
      return `• ${section.label} (${sectionKindLabel(section.kind)}): ${formatNumber(takeoff?.squareFeet ?? 0)} sq ft, ${formatNumber(takeoff?.cubicFeet ?? 0)} cu ft`
    }),
    '',
    `Area: ${formatNumber(totals.squareFeet)} sq ft`,
    `Exact volume: ${formatNumber(totals.cubicYards, 3)} yd³`,
    `Waste: ${formatQty(totals.wastePercent)}%`,
    `Order: ${formatNumber(totals.orderCubicYards)} yd³ ready-mix`,
    `Trucks: ${totals.trucks.fullTrucks} full + ${formatNumber(totals.trucks.finalLoadYd)} yd³ final load`,
    totals.trucks.shortLoad ? 'Note: final load is under 4 yd³ (short-load fee may apply).' : '',
    '',
    `Ready-mix: ${formatMoney(totals.costs.readyMix)}`,
    totals.costs.shortLoad ? `Short-load fee: ${formatMoney(totals.costs.shortLoad)}` : '',
    totals.costs.pump ? `Pump / chute: ${formatMoney(totals.costs.pump)}` : '',
    totals.costs.materials ? `Rebar / base: ${formatMoney(totals.costs.materials)}` : '',
    `Labor: ${formatMoney(totals.costs.labor)}`,
    `Overhead / profit: ${formatMoney(totals.costs.margin)}`,
    totals.costs.tax ? `Tax: ${formatMoney(totals.costs.tax)}` : '',
    `Grand total: ${formatMoney(totals.costs.grandTotal)}`,
  ]

  return lines.filter((line) => line !== '').join('\n')
}
