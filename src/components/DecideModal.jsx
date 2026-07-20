import { useState } from 'react'
import { REJECT_TYPES, QUARANTINE_TYPES, STATUS_COLORS } from '../data/catalog'
import './DecideModal.css'

const STATUS_OPTIONS = ['Release', 'Reject', 'Karantina']

export default function DecideModal({ batch, onClose, onSubmit }) {
  const [status, setStatus] = useState('Release')
  const [rejectType, setRejectType] = useState(REJECT_TYPES[0])
  const [quarantineType, setQuarantineType] = useState(QUARANTINE_TYPES[0])
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await onSubmit(batch.id, {
        status,
        rejectType: status === 'Reject' ? rejectType : undefined,
        quarantineType: status === 'Karantina' ? quarantineType : undefined,
        note: note || undefined,
      })
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal-card" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h2>Putuskan Status Mutu</h2>
        <div className="modal-batch-meta">
          <div>
            <strong>{batch.batchNo}</strong> — {batch.product}
          </div>
          <div className="modal-batch-sub">
            {batch.division} / {batch.department} · Release date {new Date(batch.releaseDate).toLocaleDateString('en-GB')}
          </div>
        </div>

        <div className="modal-status-options">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              className={`modal-status-btn${status === opt ? ' modal-status-btn-active' : ''}`}
              style={status === opt ? { background: STATUS_COLORS[opt], borderColor: STATUS_COLORS[opt] } : undefined}
              onClick={() => setStatus(opt)}
            >
              {opt}
            </button>
          ))}
        </div>

        {status === 'Reject' ? (
          <label className="modal-field">
            <span>Reject Type</span>
            <select value={rejectType} onChange={(e) => setRejectType(e.target.value)}>
              {REJECT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {status === 'Karantina' ? (
          <label className="modal-field">
            <span>Quarantine Type</span>
            <select value={quarantineType} onChange={(e) => setQuarantineType(e.target.value)}>
              {QUARANTINE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <label className="modal-field">
          <span>Catatan (opsional)</span>
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Alasan / catatan keputusan..." />
        </label>

        {error ? <div className="modal-error">{error}</div> : null}

        <div className="modal-actions">
          <button type="button" className="modal-btn-secondary" onClick={onClose} disabled={submitting}>
            Batal
          </button>
          <button type="submit" className="modal-btn-primary" disabled={submitting}>
            {submitting ? 'Menyimpan...' : 'Simpan Keputusan'}
          </button>
        </div>
      </form>
    </div>
  )
}
