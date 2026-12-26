import { sectionKindLabel } from '../calc/concrete'
import { formatMoney, formatNumber, formatQty } from '../format'
import type { Estimate, JobTotals } from '../types'

interface QuoteViewProps {
  estimate: Estimate
  totals: JobTotals
}

export function QuoteView({ estimate, totals }: QuoteViewProps) {
  const { quote } = estimate

  return (
    <article className="quote-sheet" id="customer-quote">
      <header className="quote-brand">
        <div>
          <p className="quote-kicker">Customer quote</p>
          <h2>{quote.companyName || 'Your company name'}</h2>
          <p>
            {[quote.companyPhone, quote.companyEmail].filter(Boolean).join(' · ') ||
              'Add phone and email in quote details'}
          </p>
        </div>
        <div className="quote-meta">
          <p>Date {quote.quoteDate || '—'}</p>
          <p>Valid {quote.validDays} days</p>
        </div>
      </header>

      <section className="quote-parties">
        <div>
          <h3>Prepared for</h3>
          <p>{quote.customerName || 'Customer name'}</p>
          <p>{quote.jobAddress || 'Job address'}</p>
        </div>
        <div>
          <h3>Job</h3>
          <p>{estimate.name}</p>
          <p>
            {formatNumber(totals.squareFeet)} sq ft · {formatNumber(totals.orderCubicYards)} yd³
            order
          </p>
        </div>
      </section>

      <table className="quote-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {estimate.sections.map((section, index) => {
            const takeoff = totals.sections[index]
            return (
              <tr key={section.id}>
                <td>
                  {section.label}
                  <span>{sectionKindLabel(section.kind)}</span>
                </td>
                <td>
                  {formatNumber(takeoff?.squareFeet ?? 0)} sq ft
                  <span>{formatNumber(takeoff?.cubicFeet ?? 0)} cu ft</span>
                </td>
                <td>—</td>
              </tr>
            )
          })}
          <tr>
            <td>
              Ready-mix concrete
              <span>
                {formatNumber(totals.cubicYards, 3)} yd³ exact + {formatQty(totals.wastePercent)}%
                waste, rounded to ¼ yd
              </span>
            </td>
            <td>{formatNumber(totals.orderCubicYards)} yd³</td>
            <td>{formatMoney(totals.costs.readyMix)}</td>
          </tr>
          {totals.costs.shortLoad > 0 ? (
            <tr>
              <td>Short-load fee</td>
              <td>1</td>
              <td>{formatMoney(totals.costs.shortLoad)}</td>
            </tr>
          ) : null}
          {totals.costs.pump > 0 ? (
            <tr>
              <td>Pump / chute</td>
              <td>1</td>
              <td>{formatMoney(totals.costs.pump)}</td>
            </tr>
          ) : null}
          {totals.costs.materials > 0 ? (
            <tr>
              <td>Rebar, mesh, and base materials</td>
              <td>1</td>
              <td>{formatMoney(totals.costs.materials)}</td>
            </tr>
          ) : null}
          <tr>
            <td>Labor</td>
            <td>
              {estimate.costs.laborMode === 'sqft'
                ? `${formatNumber(totals.squareFeet)} sq ft`
                : 'Flat'}
            </td>
            <td>{formatMoney(totals.costs.labor)}</td>
          </tr>
          <tr>
            <td>Overhead / profit</td>
            <td>{formatQty(estimate.costs.marginPercent)}%</td>
            <td>{formatMoney(totals.costs.margin)}</td>
          </tr>
          {totals.costs.tax > 0 ? (
            <tr>
              <td>Tax</td>
              <td>{formatQty(estimate.costs.taxPercent)}%</td>
              <td>{formatMoney(totals.costs.tax)}</td>
            </tr>
          ) : null}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan={2}>Grand total</th>
            <th>{formatMoney(totals.costs.grandTotal)}</th>
          </tr>
        </tfoot>
      </table>

      <section className="quote-terms">
        <h3>Terms</h3>
        <p>{quote.terms}</p>
      </section>

      <section className="quote-sign">
        <div>
          <p>Customer acceptance</p>
          <div className="sign-line" />
          <span>Signature</span>
        </div>
        <div>
          <p>Date</p>
          <div className="sign-line" />
          <span>Accepted on</span>
        </div>
      </section>
    </article>
  )
}
