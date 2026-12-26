import { parseNumber } from '../format'

interface NumberFieldProps {
  label: string
  value: number
  onChange: (value: number) => void
  unit?: string
  min?: number
  step?: number
  inputMode?: 'decimal' | 'numeric'
}

export function NumberField({
  label,
  value,
  onChange,
  unit,
  min = 0,
  step = 0.1,
  inputMode = 'decimal',
}: NumberFieldProps) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className="field-control">
        <input
          type="number"
          inputMode={inputMode}
          min={min}
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(event) => onChange(Math.max(min, parseNumber(event.target.value)))}
        />
        {unit ? <span className="field-unit">{unit}</span> : null}
      </span>
    </label>
  )
}

interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'tel' | 'email' | 'date'
  placeholder?: string
}

export function TextField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: TextFieldProps) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className="field-control">
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      </span>
    </label>
  )
}
