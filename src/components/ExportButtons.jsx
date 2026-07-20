import { exportToExcel, exportToPdf } from '../utils/exportReport'
import './ExportButtons.css'

export default function ExportButtons({ records }) {
  return (
    <div className="export-buttons">
      <span className="export-label">Export ({records.length} record{records.length === 1 ? '' : 's'}):</span>
      <button type="button" onClick={() => exportToExcel(records)} disabled={!records.length}>
        Excel
      </button>
      <button type="button" onClick={() => exportToPdf(records)} disabled={!records.length}>
        PDF
      </button>
    </div>
  )
}
