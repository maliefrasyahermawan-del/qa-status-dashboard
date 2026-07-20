import { useState } from 'react'
import { parseSpreadsheetFile, downloadImportTemplate, EXPECTED_COLUMNS } from '../utils/spreadsheet'
import { api } from '../api/client'
import './ImportTab.css'

export default function ImportTab({ onRefresh }) {
  const [fileName, setFileName] = useState('')
  const [rows, setRows] = useState([])
  const [parseError, setParseError] = useState(null)
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setResult(null)
    setParseError(null)
    try {
      const parsed = await parseSpreadsheetFile(file)
      setRows(parsed)
    } catch (err) {
      setParseError(err.message)
      setRows([])
    }
  }

  async function handleImport() {
    setSubmitting(true)
    setResult(null)
    try {
      const res = await api.importBatches(rows)
      setResult(res)
      await onRefresh()
    } catch (err) {
      setResult({ error: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  const validRows = rows.filter((r) => r.batchNo && r.product && r.division && r.department && r.releaseDate)

  return (
    <div className="tab-panel">
      <div className="section-title">Import Batch dari CSV / Excel</div>

      <div className="import-panel">
        <p className="import-help">
          Kolom yang dikenali: <code>{EXPECTED_COLUMNS.join(', ')}</code>. Kolom <code>batchNo</code>,{' '}
          <code>product</code>, <code>productType</code>, <code>division</code>, <code>department</code>,{' '}
          <code>releaseDate</code> wajib diisi. <code>statusMutu</code> boleh dikosongkan (default Pending).
        </p>

        <div className="import-actions">
          <button type="button" className="import-template-btn" onClick={downloadImportTemplate}>
            Unduh Template CSV
          </button>
          <label className="import-file-btn">
            Pilih File (.csv, .xlsx)
            <input type="file" accept=".csv,.xlsx,.xls" onChange={handleFile} hidden />
          </label>
          {fileName ? <span className="import-filename">{fileName}</span> : null}
        </div>

        {parseError ? <div className="import-error">Gagal membaca file: {parseError}</div> : null}

        {rows.length > 0 ? (
          <>
            <div className="import-summary">
              {rows.length} baris terbaca · {validRows.length} valid · {rows.length - validRows.length} tidak lengkap
            </div>
            <div className="import-preview">
              <table>
                <thead>
                  <tr>
                    <th>No Batch</th>
                    <th>Produk</th>
                    <th>Division</th>
                    <th>Department</th>
                    <th>Release Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 8).map((r, i) => (
                    <tr key={i}>
                      <td>{r.batchNo}</td>
                      <td>{r.product}</td>
                      <td>{r.division}</td>
                      <td>{r.department}</td>
                      <td>{r.releaseDate}</td>
                      <td>{r.statusMutu || 'Pending'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > 8 ? <div className="import-more">…dan {rows.length - 8} baris lainnya</div> : null}
            </div>

            <button
              type="button"
              className="import-submit-btn"
              onClick={handleImport}
              disabled={submitting || validRows.length === 0}
            >
              {submitting ? 'Mengimpor...' : `Impor ${validRows.length} Batch`}
            </button>
          </>
        ) : null}

        {result ? (
          result.error ? (
            <div className="import-error">Gagal impor: {result.error}</div>
          ) : (
            <div className="import-result">
              <div>
                Berhasil impor <strong>{result.inserted}</strong> batch, dilewati <strong>{result.skipped}</strong>.
              </div>
              {result.errors?.length ? (
                <ul>
                  {result.errors.slice(0, 10).map((e, i) => (
                    <li key={i}>
                      Baris {e.row}: {e.reason}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          )
        ) : null}
      </div>
    </div>
  )
}
