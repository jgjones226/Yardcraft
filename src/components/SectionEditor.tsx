import { sectionKindLabel } from '../calc/concrete'
import { formatNumber } from '../format'
import type { JobSection, SectionTakeoff } from '../types'
import { NumberField, TextField } from './NumberField'

interface SectionEditorProps {
  section: JobSection
  takeoff?: SectionTakeoff
  onChange: (section: JobSection) => void
  onRemove: () => void
}

export function SectionEditor({ section, takeoff, onChange, onRemove }: SectionEditorProps) {
  return (
    <article className="panel section-card">
      <header className="section-head">
        <div>
          <p className="eyebrow">{sectionKindLabel(section.kind)}</p>
          <TextField
            label="Section name"
            value={section.label}
            onChange={(label) => onChange({ ...section, label })}
          />
        </div>
        <button type="button" className="btn ghost danger" onClick={onRemove}>
          Remove
        </button>
      </header>

      {section.kind === 'slab' ? (
        <div className="field-grid">
          <NumberField
            label="Length"
            unit="ft"
            value={section.lengthFt}
            onChange={(lengthFt) => onChange({ ...section, lengthFt })}
          />
          <NumberField
            label="Width"
            unit="ft"
            value={section.widthFt}
            onChange={(widthFt) => onChange({ ...section, widthFt })}
          />
          <NumberField
            label="Thickness"
            unit="in"
            value={section.thicknessIn}
            onChange={(thicknessIn) => onChange({ ...section, thicknessIn })}
          />
          <label className="toggle">
            <input
              type="checkbox"
              checked={section.thickenedEdge}
              onChange={(event) =>
                onChange({ ...section, thickenedEdge: event.target.checked })
              }
            />
            Thickened edge
          </label>
          {section.thickenedEdge ? (
            <>
              <NumberField
                label="Edge width"
                unit="in"
                value={section.edgeWidthIn}
                onChange={(edgeWidthIn) => onChange({ ...section, edgeWidthIn })}
              />
              <NumberField
                label="Edge depth"
                unit="in"
                value={section.edgeDepthIn}
                onChange={(edgeDepthIn) => onChange({ ...section, edgeDepthIn })}
              />
            </>
          ) : null}
        </div>
      ) : null}

      {section.kind === 'footing' ? (
        <div className="field-grid">
          <NumberField
            label="Length"
            unit="ft"
            value={section.lengthFt}
            onChange={(lengthFt) => onChange({ ...section, lengthFt })}
          />
          <NumberField
            label="Height / depth"
            unit="in"
            value={section.heightIn}
            onChange={(heightIn) => onChange({ ...section, heightIn })}
          />
          <NumberField
            label="Width"
            unit="in"
            value={section.widthIn}
            onChange={(widthIn) => onChange({ ...section, widthIn })}
          />
        </div>
      ) : null}

      {section.kind === 'column' ? (
        <div className="field-grid">
          <NumberField
            label="Diameter"
            unit="in"
            value={section.diameterIn}
            onChange={(diameterIn) => onChange({ ...section, diameterIn })}
          />
          <NumberField
            label="Depth"
            unit="ft"
            value={section.depthFt}
            onChange={(depthFt) => onChange({ ...section, depthFt })}
          />
          <NumberField
            label="Quantity"
            unit="holes"
            step={1}
            inputMode="numeric"
            value={section.quantity}
            onChange={(quantity) => onChange({ ...section, quantity })}
          />
        </div>
      ) : null}

      {section.kind === 'stairs' ? (
        <div className="field-grid">
          <NumberField
            label="Steps"
            step={1}
            inputMode="numeric"
            value={section.steps}
            onChange={(steps) => onChange({ ...section, steps })}
          />
          <NumberField
            label="Rise"
            unit="in"
            value={section.riseIn}
            onChange={(riseIn) => onChange({ ...section, riseIn })}
          />
          <NumberField
            label="Run"
            unit="in"
            value={section.runIn}
            onChange={(runIn) => onChange({ ...section, runIn })}
          />
          <NumberField
            label="Width"
            unit="in"
            value={section.widthIn}
            onChange={(widthIn) => onChange({ ...section, widthIn })}
          />
          <NumberField
            label="Platform depth"
            unit="in"
            value={section.platformDepthIn}
            onChange={(platformDepthIn) => onChange({ ...section, platformDepthIn })}
          />
        </div>
      ) : null}

      <p className="section-takeoff">
        {formatNumber(takeoff?.squareFeet ?? 0)} sq ft · {formatNumber(takeoff?.cubicFeet ?? 0)} cu ft ·{' '}
        {formatNumber((takeoff?.cubicFeet ?? 0) / 27, 3)} yd³
      </p>
    </article>
  )
}
