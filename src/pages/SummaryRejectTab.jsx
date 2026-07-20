import { useMemo } from 'react'
import KpiCard from '../components/KpiCard'
import ChartCard from '../components/ChartCard'
import DonutChart from '../components/DonutChart'
import DataTable from '../components/DataTable'
import { countByStatus, groupCount, proportionWithPercent } from '../utils/aggregate'
import { STATUS_COLORS } from '../data/catalog'
import './Tabs.css'

export default function SummaryRejectTab({ records }) {
  const counts = useMemo(() => countByStatus(records), [records])
  const totalDetermined = counts.Release + counts.Reject
  const pctReject = totalDetermined ? ((counts.Reject / totalDetermined) * 100).toFixed(2) : '0.00'

  const rejectRows = useMemo(() => records.filter((r) => r.statusMutu === 'Reject'), [records])

  const rejectTypeData = useMemo(
    () => proportionWithPercent(groupCount(rejectRows, 'rejectType')),
    [rejectRows],
  )
  const rejectDivisionData = useMemo(
    () => proportionWithPercent(groupCount(rejectRows, 'division')),
    [rejectRows],
  )

  const columns = [
    { key: 'batchNo', label: 'No Batch' },
    { key: 'product', label: 'Produk' },
    { key: 'division', label: 'Division' },
    { key: 'reviewer', label: 'Reviewer' },
    { key: 'releaseDateLabel', label: 'Tanggal' },
    { key: 'rejectType', label: 'Reject Type' },
    { key: 'description', label: 'Description' },
  ]

  return (
    <div className="tab-panel">
      <div className="kpi-row">
        <KpiCard label="Total Reject" value={counts.Reject} color={STATUS_COLORS.Reject} />
        <KpiCard label="Percentage Reject" value={`${pctReject}%`} color={STATUS_COLORS.Reject} />
        <KpiCard label="Total Quality Product" value={records.length} />
      </div>

      <div className="chart-grid">
        <ChartCard title="Proportion of Reject Type">
          {rejectTypeData.length ? (
            <DonutChart data={rejectTypeData} colors={['#e0393e', '#e8776c', '#f2a49a', '#f7c9c2']} />
          ) : (
            <p style={{ fontSize: 12, color: 'var(--muted)' }}>No reject records in the current filter.</p>
          )}
        </ChartCard>
        <ChartCard title="Reject by Division">
          {rejectDivisionData.length ? (
            <DonutChart data={rejectDivisionData} />
          ) : (
            <p style={{ fontSize: 12, color: 'var(--muted)' }}>No reject records in the current filter.</p>
          )}
        </ChartCard>
      </div>

      <div className="section-title">Reject Records</div>
      <DataTable columns={columns} rows={rejectRows} emptyLabel="No reject records match the current filters." />
    </div>
  )
}
