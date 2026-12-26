import type { Estimate } from '../types'
import { NumberField, TextField } from './NumberField'

interface QuotePanelProps {
  estimate: Estimate
  onChange: (estimate: Estimate) => void
}

export function QuotePanel({ estimate, onChange }: QuotePanelProps) {
  const quote = estimate.quote

  function patch(partial: Partial<Estimate['quote']>) {
    onChange({ ...estimate, quote: { ...quote, ...partial } })
  }

  return (
    <section className="panel no-print">
      <h2>Quote details</h2>
      <div className="field-grid">
        <TextField
          label="Company name"
          value={quote.companyName}
          onChange={(companyName) => patch({ companyName })}
        />
        <TextField
          label="Phone"
          type="tel"
          value={quote.companyPhone}
          onChange={(companyPhone) => patch({ companyPhone })}
        />
        <TextField
          label="Email"
          type="email"
          value={quote.companyEmail}
          onChange={(companyEmail) => patch({ companyEmail })}
        />
        <TextField
          label="Customer name"
          value={quote.customerName}
          onChange={(customerName) => patch({ customerName })}
        />
        <TextField
          label="Job address"
          value={quote.jobAddress}
          onChange={(jobAddress) => patch({ jobAddress })}
        />
        <TextField
          label="Quote date"
          type="date"
          value={quote.quoteDate}
          onChange={(quoteDate) => patch({ quoteDate })}
        />
        <NumberField
          label="Valid for"
          unit="days"
          step={1}
          inputMode="numeric"
          value={quote.validDays}
          onChange={(validDays) => patch({ validDays })}
        />
      </div>
      <label className="field">
        <span className="field-label">Terms</span>
        <textarea
          rows={5}
          value={quote.terms}
          onChange={(event) => patch({ terms: event.target.value })}
        />
      </label>
    </section>
  )
}
