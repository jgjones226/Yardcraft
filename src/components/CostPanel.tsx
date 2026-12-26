import { formatMoney } from '../format'
import type { Estimate, JobTotals } from '../types'
import { NumberField } from './NumberField'

interface CostPanelProps {
  estimate: Estimate
  totals: JobTotals
  onChange: (estimate: Estimate) => void
}

export function CostPanel({ estimate, totals, onChange }: CostPanelProps) {
  const costs = estimate.costs

  function patch(partial: Partial<Estimate['costs']>) {
    onChange({ ...estimate, costs: { ...costs, ...partial } })
  }

  return (
    <section className="panel">
      <h2>Contractor cost breakdown</h2>
      <div className="field-grid">
        <NumberField
          label="Ready-mix"
          unit="$/yd³"
          value={costs.readyMixPerYard}
          onChange={(readyMixPerYard) => patch({ readyMixPerYard })}
        />
        <NumberField
          label="Short-load fee"
          unit="$"
          value={costs.shortLoadFee}
          onChange={(shortLoadFee) => patch({ shortLoadFee })}
        />
        <NumberField
          label="Pump / chute fee"
          unit="$"
          value={costs.pumpFee}
          onChange={(pumpFee) => patch({ pumpFee })}
        />
        <NumberField
          label="Rebar / base materials"
          unit="$"
          value={costs.materialsCost}
          onChange={(materialsCost) => patch({ materialsCost })}
        />
      </div>

      <div className="chip-row" role="group" aria-label="Labor mode">
        <button
          type="button"
          className={costs.laborMode === 'sqft' ? 'chip active' : 'chip'}
          onClick={() => patch({ laborMode: 'sqft' })}
        >
          Labor $/sq ft
        </button>
        <button
          type="button"
          className={costs.laborMode === 'flat' ? 'chip active' : 'chip'}
          onClick={() => patch({ laborMode: 'flat' })}
        >
          Flat labor
        </button>
      </div>
      {costs.laborMode === 'sqft' ? (
        <NumberField
          label="Labor rate"
          unit="$/sq ft"
          value={costs.laborRatePerSqFt}
          onChange={(laborRatePerSqFt) => patch({ laborRatePerSqFt })}
        />
      ) : (
        <NumberField
          label="Flat labor"
          unit="$"
          value={costs.laborFlat}
          onChange={(laborFlat) => patch({ laborFlat })}
        />
      )}

      <div className="field-grid">
        <NumberField
          label="Profit / overhead"
          unit="%"
          value={costs.marginPercent}
          onChange={(marginPercent) => patch({ marginPercent })}
        />
        <NumberField
          label="Tax"
          unit="%"
          value={costs.taxPercent}
          onChange={(taxPercent) => patch({ taxPercent })}
        />
      </div>

      <dl className="stat-list money">
        <div>
          <dt>Ready-mix ({totals.orderCubicYards} yd³)</dt>
          <dd>{formatMoney(totals.costs.readyMix)}</dd>
        </div>
        <div>
          <dt>Short-load fee</dt>
          <dd>{formatMoney(totals.costs.shortLoad)}</dd>
        </div>
        <div>
          <dt>Pump / chute</dt>
          <dd>{formatMoney(totals.costs.pump)}</dd>
        </div>
        <div>
          <dt>Rebar / base</dt>
          <dd>{formatMoney(totals.costs.materials)}</dd>
        </div>
        <div>
          <dt>Labor</dt>
          <dd>{formatMoney(totals.costs.labor)}</dd>
        </div>
        <div>
          <dt>Subtotal</dt>
          <dd>{formatMoney(totals.costs.subtotal)}</dd>
        </div>
        <div>
          <dt>Margin</dt>
          <dd>{formatMoney(totals.costs.margin)}</dd>
        </div>
        <div>
          <dt>Tax</dt>
          <dd>{formatMoney(totals.costs.tax)}</dd>
        </div>
        <div className="grand">
          <dt>Grand total</dt>
          <dd>{formatMoney(totals.costs.grandTotal)}</dd>
        </div>
      </dl>
    </section>
  )
}
