import { useMemo, useState } from 'react'
import KpiCard from '../components/KpiCard'
import DataTable from '../components/DataTable'
import DecideModal from '../components/DecideModal'
import { api } from '../api/client'
import { STATUS_COLORS } from '../data/catalog'
import './Tabs.css'

export default function DecisionsTab({ records, onRefresh }) {
  const [selected, setSelected] = useState(null)

  const pending = useMemo(() => records.filter((r) => r.statusMutu === 'Pending'), [records])

  async function handleDecide(id, payload) {
    await api.decideBatch(id, payload)
    await onRefresh()
  }

  const columns = [
    { key: 'batchNo', label: 'No Batch' },
    { key: 'product', label: 'Produk' },
    { key: 'division', label: 'Division' },
    { key: 'department', label: 'Department' },
    { key: 'reviewer', label: 'Reviewer' },
    {
      key: 'releaseDateLabel',
      label: 'Tanggal',
      render: (row) => new Date(row.releaseDate).toLocaleDateString('en-GB'),
    },
    { key: 'description', label: 'Description' },
    {
      key: 'action',
      label: 'Aksi',
      render: (row) => (
        <button type="button" className="decide-btn" onClick={() => setSelected(row)}>
          Putuskan
        </button>
      ),
    },
  ]

  return (
    <div className="tab-panel">
      <div className="kpi-row">
        <KpiCard label="Awaiting Decision" value={pending.length} color={STATUS_COLORS.Pending} />
      </div>

      <div className="section-title">Batch Menunggu Keputusan</div>
      <DataTable columns={columns} rows={pending} emptyLabel="Tidak ada batch yang menunggu keputusan." />

      {selected ? (
        <DecideModal batch={selected} onClose={() => setSelected(null)} onSubmit={handleDecide} />
      ) : null}
    </div>
  )
}
