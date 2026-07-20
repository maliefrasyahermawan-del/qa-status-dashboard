import { useMemo, useState } from 'react'
import { DIVISIONS, REVIEWERS } from '../data/catalog'
import { api } from '../api/client'
import './NewBatchTab.css'

const EMPTY_FORM = {
  batchNo: '',
  division: '',
  department: '',
  productType: '',
  product: '',
  reviewer: '',
  releaseDate: new Date().toISOString().slice(0, 10),
  description: '',
}

export default function NewBatchTab({ onRefresh }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const departments = useMemo(
    () => DIVISIONS.find((d) => d.name === form.division)?.departments ?? [],
    [form.division],
  )
  const productTypes = useMemo(
    () => departments.find((d) => d.name === form.department)?.productTypes ?? [],
    [departments, form.department],
  )
  const products = useMemo(
    () => productTypes.find((t) => t.name === form.productType)?.products ?? [],
    [productTypes, form.productType],
  )

  function update(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'division') {
        next.department = ''
        next.productType = ''
        next.product = ''
      } else if (field === 'department') {
        next.productType = ''
        next.product = ''
      } else if (field === 'productType') {
        next.product = ''
      }
      return next
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)
    try {
      const { batch } = await api.createBatch(form)
      setSuccess(`Batch ${batch.batchNo} berhasil didaftarkan dengan status Pending.`)
      setForm({ ...EMPTY_FORM, releaseDate: form.releaseDate })
      await onRefresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const canSubmit = form.batchNo && form.division && form.department && form.productType && form.product && form.releaseDate

  return (
    <div className="tab-panel">
      <div className="section-title">Daftarkan Batch Baru</div>
      <form className="new-batch-form" onSubmit={handleSubmit}>
        <label className="nb-field">
          <span>No Batch</span>
          <input
            type="text"
            value={form.batchNo}
            onChange={(e) => update('batchNo', e.target.value)}
            placeholder="mis. 2026072001"
            required
          />
        </label>

        <label className="nb-field">
          <span>Division</span>
          <select value={form.division} onChange={(e) => update('division', e.target.value)} required>
            <option value="">Pilih division</option>
            {DIVISIONS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </label>

        <label className="nb-field">
          <span>Department</span>
          <select
            value={form.department}
            onChange={(e) => update('department', e.target.value)}
            required
            disabled={!departments.length}
          >
            <option value="">Pilih department</option>
            {departments.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </label>

        <label className="nb-field">
          <span>Product Type</span>
          <select
            value={form.productType}
            onChange={(e) => update('productType', e.target.value)}
            required
            disabled={!productTypes.length}
          >
            <option value="">Pilih product type</option>
            {productTypes.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>
        </label>

        <label className="nb-field">
          <span>Product Name</span>
          <select
            value={form.product}
            onChange={(e) => update('product', e.target.value)}
            required
            disabled={!products.length}
          >
            <option value="">Pilih product name</option>
            {products.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        <label className="nb-field">
          <span>Reviewer</span>
          <select value={form.reviewer} onChange={(e) => update('reviewer', e.target.value)}>
            <option value="">Belum ditentukan</option>
            {REVIEWERS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>

        <label className="nb-field">
          <span>Release Date</span>
          <input
            type="date"
            value={form.releaseDate}
            onChange={(e) => update('releaseDate', e.target.value)}
            required
          />
        </label>

        <label className="nb-field nb-field-wide">
          <span>Description</span>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="Catatan tambahan (opsional)"
          />
        </label>

        {error ? <div className="nb-error">{error}</div> : null}
        {success ? <div className="nb-success">{success}</div> : null}

        <button type="submit" className="nb-submit" disabled={!canSubmit || submitting}>
          {submitting ? 'Menyimpan...' : 'Daftarkan Batch (status: Pending)'}
        </button>
      </form>
    </div>
  )
}
