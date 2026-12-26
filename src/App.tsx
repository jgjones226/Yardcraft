import { useEffect, useMemo, useState } from 'react'
import { calculateJob } from './calc/concrete'
import { MaterialsPanel } from './components/MaterialsPanel'
import { CostPanel } from './components/CostPanel'
import { EtsyHeroCta } from './components/EtsyCta'
import { Overview } from './components/Overview'
import { QuotePanel } from './components/QuotePanel'
import { QuoteView } from './components/QuoteView'
import { SavedEstimates } from './components/SavedEstimates'
import { SectionEditor } from './components/SectionEditor'
import { SummaryCards } from './components/SummaryCards'
import { TextField } from './components/NumberField'
import {
  PRESETS,
  createColumn,
  createEmptyEstimate,
  createFooting,
  createSlab,
  createStairs,
} from './defaults'
import { buildQuoteText } from './quoteText'
import {
  applyBrand,
  duplicateEstimate,
  loadActiveEstimate,
  loadBrand,
  loadEstimates,
  saveActiveEstimate,
  saveBrand,
  saveEstimates,
  upsertEstimate,
} from './storage'
import type { Estimate, JobSection } from './types'

export default function App() {
  const [estimate, setEstimate] = useState<Estimate>(() => loadActiveEstimate())
  const [saved, setSaved] = useState<Estimate[]>(() => loadEstimates())
  const [status, setStatus] = useState('')
  const [showQuote, setShowQuote] = useState(false)

  const totals = useMemo(() => calculateJob(estimate), [estimate])

  useEffect(() => {
    saveActiveEstimate(estimate)
    saveBrand({
      companyName: estimate.quote.companyName,
      companyPhone: estimate.quote.companyPhone,
      companyEmail: estimate.quote.companyEmail,
    })
  }, [estimate])

  function updateSection(next: JobSection) {
    setEstimate((current) => ({
      ...current,
      sections: current.sections.map((section) => (section.id === next.id ? next : section)),
    }))
  }

  function addSection(section: JobSection) {
    setEstimate((current) => ({ ...current, sections: [...current.sections, section] }))
  }

  function persistSaved(nextEstimate: Estimate) {
    const nextSaved = upsertEstimate(saved, nextEstimate)
    setSaved(nextSaved)
    saveEstimates(nextSaved)
    setEstimate(nextEstimate)
  }

  function handleSave() {
    persistSaved(estimate)
    setStatus('Estimate saved on this device.')
  }

  function handleNew() {
    const next = applyBrand(createEmptyEstimate(), loadBrand())
    setEstimate(next)
    setShowQuote(false)
    setStatus('Started a new estimate.')
  }

  async function handleCopy() {
    const text = buildQuoteText(estimate, totals)
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Quote summary copied. Paste it into a text message.')
    } catch {
      setStatus(text)
    }
  }

  function handlePrint() {
    setShowQuote(true)
    window.setTimeout(() => window.print(), 50)
  }

  return (
    <div className={showQuote ? 'app quote-mode' : 'app'}>
      <header className="topbar no-print">
        <div>
          <p className="brand-kicker">Concrete & Flatwork</p>
          <h1>YardCraft</h1>
        </div>
        <p className="topbar-note">Job-site yardage, trucks, and customer quotes.</p>
      </header>

      {showQuote ? null : <EtsyHeroCta />}

      <SummaryCards totals={totals} />

      <div className="toolbar no-print">
        <TextField
          label="Estimate name"
          value={estimate.name}
          onChange={(name) => setEstimate({ ...estimate, name })}
        />
        <div className="toolbar-actions">
          <button type="button" className="btn" onClick={handleSave}>
            Save
          </button>
          <button type="button" className="btn ghost" onClick={handleNew}>
            New
          </button>
          <button type="button" className="btn ghost" onClick={() => setShowQuote((open) => !open)}>
            {showQuote ? 'Back to calculator' : 'Preview quote'}
          </button>
          <button type="button" className="btn ghost" onClick={handleCopy}>
            Copy text
          </button>
          <button type="button" className="btn amber" onClick={handlePrint}>
            Print / PDF
          </button>
        </div>
        {status ? <p className="status">{status}</p> : null}
      </div>

      {showQuote ? (
        <QuoteView estimate={estimate} totals={totals} />
      ) : (
        <>
          <section className="panel no-print">
            <h2>Pour sections</h2>
            <p className="lede">Add every slab, footing, hole, or stair on this job.</p>
            <div className="chip-row">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="chip"
                  onClick={() => addSection(preset.section())}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="add-row">
              <button type="button" className="btn" onClick={() => addSection(createSlab())}>
                Add slab
              </button>
              <button type="button" className="btn" onClick={() => addSection(createFooting())}>
                Add footing
              </button>
              <button type="button" className="btn" onClick={() => addSection(createColumn())}>
                Add columns
              </button>
              <button type="button" className="btn" onClick={() => addSection(createStairs())}>
                Add stairs
              </button>
            </div>
          </section>

          {estimate.sections.length === 0 ? (
            <p className="empty no-print">No sections yet. Tap a preset or add a pour.</p>
          ) : (
            estimate.sections.map((section, index) => (
              <SectionEditor
                key={section.id}
                section={section}
                takeoff={totals.sections[index]}
                onChange={updateSection}
                onRemove={() =>
                  setEstimate((current) => ({
                    ...current,
                    sections: current.sections.filter((item) => item.id !== section.id),
                  }))
                }
              />
            ))
          )}

          <MaterialsPanel estimate={estimate} totals={totals} onChange={setEstimate} />
          <CostPanel estimate={estimate} totals={totals} onChange={setEstimate} />
          <QuotePanel estimate={estimate} onChange={setEstimate} />
          <SavedEstimates
            estimates={saved}
            activeId={estimate.id}
            onLoad={(item) => {
              setEstimate(item)
              setShowQuote(false)
              setStatus(`Loaded ${item.name}.`)
            }}
            onDuplicate={(item) => {
              const copy = duplicateEstimate(item)
              persistSaved(copy)
              setStatus(`Duplicated ${item.name}.`)
            }}
            onDelete={(id) => {
              const nextSaved = saved.filter((item) => item.id !== id)
              setSaved(nextSaved)
              saveEstimates(nextSaved)
              setStatus('Estimate deleted.')
            }}
          />
          <Overview />
        </>
      )}

      <div className="print-only">
        <QuoteView estimate={estimate} totals={totals} />
      </div>
    </div>
  )
}
