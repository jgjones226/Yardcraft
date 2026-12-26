import type { Estimate } from '../types'

interface SavedEstimatesProps {
  estimates: Estimate[]
  activeId: string
  onLoad: (estimate: Estimate) => void
  onDuplicate: (estimate: Estimate) => void
  onDelete: (id: string) => void
}

export function SavedEstimates({
  estimates,
  activeId,
  onLoad,
  onDuplicate,
  onDelete,
}: SavedEstimatesProps) {
  return (
    <section className="panel no-print">
      <h2>Saved estimates</h2>
      {estimates.length === 0 ? (
        <p className="lede">Save this job to reload it later on this phone.</p>
      ) : (
        <ul className="saved-list">
          {estimates.map((estimate) => (
            <li key={estimate.id} className={estimate.id === activeId ? 'active' : ''}>
              <div>
                <strong>{estimate.name}</strong>
                <span>{new Date(estimate.updatedAt).toLocaleString()}</span>
              </div>
              <div className="saved-actions">
                <button type="button" className="btn ghost" onClick={() => onLoad(estimate)}>
                  Load
                </button>
                <button type="button" className="btn ghost" onClick={() => onDuplicate(estimate)}>
                  Duplicate
                </button>
                <button
                  type="button"
                  className="btn ghost danger"
                  onClick={() => onDelete(estimate.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
