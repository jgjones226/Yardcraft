import { formatMoney, formatNumber } from '../format'
import type { JobTotals } from '../types'

export function SummaryCards({ totals }: { totals: JobTotals }) {
  return (
    <section className="summary-grid" aria-label="Job summary">
      <article className="summary-card">
        <p>Square feet</p>
        <strong>{formatNumber(totals.squareFeet)}</strong>
      </article>
      <article className="summary-card">
        <p>Exact yards</p>
        <strong>{formatNumber(totals.cubicYards, 3)}</strong>
      </article>
      <article className="summary-card accent">
        <p>Order yards</p>
        <strong>{formatNumber(totals.orderCubicYards)}</strong>
      </article>
      <article className="summary-card">
        <p>Quote total</p>
        <strong>{formatMoney(totals.costs.grandTotal)}</strong>
      </article>
    </section>
  )
}
