import { formatNumber, formatQty } from '../format'
import type { Estimate, JobTotals, RebarSpacing, WastePreset } from '../types'
import { NumberField } from './NumberField'

interface MaterialsPanelProps {
  estimate: Estimate
  totals: JobTotals
  onChange: (estimate: Estimate) => void
}

const WASTE_OPTIONS: WastePreset[] = [5, 10, 15, 'custom']
const SPACING_OPTIONS: RebarSpacing[] = [12, 16, 18, 24]

export function MaterialsPanel({ estimate, totals, onChange }: MaterialsPanelProps) {
  return (
    <section className="panel">
      <h2>Ready-mix & materials</h2>
      <p className="lede">Live takeoff updates as you edit sections.</p>

      <div className="chip-row" role="group" aria-label="Waste factor">
        {WASTE_OPTIONS.map((option) => (
          <button
            key={String(option)}
            type="button"
            className={estimate.wastePreset === option ? 'chip active' : 'chip'}
            onClick={() => onChange({ ...estimate, wastePreset: option })}
          >
            {option === 'custom' ? 'Custom' : `${option}% waste`}
          </button>
        ))}
      </div>
      {estimate.wastePreset === 'custom' ? (
        <NumberField
          label="Custom waste"
          unit="%"
          value={estimate.customWastePercent}
          onChange={(customWastePercent) => onChange({ ...estimate, customWastePercent })}
        />
      ) : null}

      <dl className="stat-list">
        <div>
          <dt>Cubic feet</dt>
          <dd>{formatNumber(totals.cubicFeet)}</dd>
        </div>
        <div>
          <dt>Exact cubic yards</dt>
          <dd>{formatNumber(totals.cubicYards, 3)}</dd>
        </div>
        <div>
          <dt>With {formatQty(totals.wastePercent)}% waste</dt>
          <dd>{formatNumber(totals.cubicYardsWithWaste, 3)} yd³</dd>
        </div>
        <div>
          <dt>Quarter-yard order</dt>
          <dd>{formatNumber(totals.orderCubicYards)} yd³</dd>
        </div>
      </dl>

      <h3>Truckload planner</h3>
      <NumberField
        label="Truck capacity"
        unit="yd³"
        value={estimate.truckCapacityYd}
        onChange={(truckCapacityYd) => onChange({ ...estimate, truckCapacityYd })}
      />
      <dl className="stat-list">
        <div>
          <dt>Full trucks</dt>
          <dd>{totals.trucks.fullTrucks}</dd>
        </div>
        <div>
          <dt>Final truck load</dt>
          <dd>{formatNumber(totals.trucks.finalLoadYd)} yd³</dd>
        </div>
        <div>
          <dt>Trips</dt>
          <dd>{totals.trucks.trips}</dd>
        </div>
      </dl>
      {totals.trucks.shortLoad ? (
        <p className="warn">
          Short-load warning: the last truck is under 4 yd³. Many plants add a short-load fee.
        </p>
      ) : null}

      <h3>Bagged concrete equivalent</h3>
      <dl className="stat-list">
        <div>
          <dt>80 lb bags (0.60 cu ft)</dt>
          <dd>{totals.bags80}</dd>
        </div>
        <div>
          <dt>60 lb bags (0.45 cu ft)</dt>
          <dd>{totals.bags60}</dd>
        </div>
      </dl>

      <h3>#4 rebar grid</h3>
      <div className="chip-row" role="group" aria-label="Rebar spacing">
        {SPACING_OPTIONS.map((spacing) => (
          <button
            key={spacing}
            type="button"
            className={estimate.rebarSpacingIn === spacing ? 'chip active' : 'chip'}
            onClick={() => onChange({ ...estimate, rebarSpacingIn: spacing })}
          >
            {spacing}" OC
          </button>
        ))}
      </div>
      <dl className="stat-list">
        <div>
          <dt>Linear feet</dt>
          <dd>{formatNumber(totals.rebar.linearFeet)}</dd>
        </div>
        <div>
          <dt>20-ft sticks</dt>
          <dd>{totals.rebar.sticks20ft}</dd>
        </div>
      </dl>
      <p className="hint">
        Slabs and stairs use a two-way grid. Footings count two continuous bars. Columns count four
        vertical bars.
      </p>

      <h3>6×6 wire mesh</h3>
      <dl className="stat-list">
        <div>
          <dt>Coverage</dt>
          <dd>{formatNumber(totals.mesh.squareFeet)} sq ft</dd>
        </div>
        <div>
          <dt>5×10 sheets</dt>
          <dd>{totals.mesh.sheets5x10}</dd>
        </div>
        <div>
          <dt>5×150 rolls</dt>
          <dd>{totals.mesh.rolls5x150}</dd>
        </div>
      </dl>

      <h3>Gravel sub-base</h3>
      <NumberField
        label="Base depth"
        unit="in"
        value={estimate.gravelDepthIn}
        onChange={(gravelDepthIn) => onChange({ ...estimate, gravelDepthIn })}
      />
      <dl className="stat-list">
        <div>
          <dt>Cubic yards</dt>
          <dd>{formatNumber(totals.gravel.cubicYards, 3)}</dd>
        </div>
        <div>
          <dt>Tons (1.4 t/yd³)</dt>
          <dd>{formatNumber(totals.gravel.tons)}</dd>
        </div>
      </dl>
    </section>
  )
}
