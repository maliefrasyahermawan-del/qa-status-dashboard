import { useMemo } from 'react'
import KpiCard from '../components/KpiCard'
import ChartCard from '../components/ChartCard'
import DonutChart from '../components/DonutChart'
import DataTable from '../components/DataTable'
import { countByStatus, groupCount, proportionWithPercent } from '../utils/aggregate'
import { STATUS_COLORS } from '../data/catalog'
import './Tabs.css'

export default function SummaryReleaseTab({ records }) {
  const counts = useMemo(() => countByStatus(records), [records])
  const pctRelease = records.length ? ((counts.Release / records.length) * 100).toFixed(2) : '0.00'
  const pctQuarantine = records.length ? ((counts.Karantina / records.length) * 100).toFixed(2) : '0.00'

  const releaseTypeData = useMemo(() => {
    const released = records.filter((r) => r.statusMutu === 'Release')
    return proportionWithPercent(groupCount(released, 'productType'))
  }, [records])

  const quarantineTypeData = useMemo(() => {
    const quarantined = records.filter((r) => r.statusMutu === 'Karantina')
    return proportionWithPercent(groupCount(quarantined, 'quarantineType'))
  }, [records])

  const tableRows = useMemo(
    () => records.filter((r) => r.statusMutu === 'Release' || r.statusMutu === 'Karantina'),
    [records],
  )

  const columns = [
    { key: 'batchNo', label: 'No Batch' },
    { key: 'product', label: 'Produk' },
    { key: 'releaseDateLabel', label: 'Tanggal Release' },
    { key: 'closeDevDateLabel', label: 'Close Dev Date' },
    {
      key: 'statusMutu',
      label: 'Status Mutu',
      render: (row) => (
        <span
          className="status-pill"
          style={{ background: STATUS_COLORS[row.statusMutu] }}
        >
          {row.statusMutu}
        </span>
      ),
    },
    { key: 'description', label: 'Description' },
  ]

  return (
    <div className="tab-panel">
      <div className="kpi-row">
        <KpiCard label="Total Release" value={counts.Release} color={STATUS_COLORS.Release} />
        <KpiCard label="Percentage Release" value={`${pctRelease}%`} color={STATUS_COLORS.Release} />
        <KpiCard label="Total Quarantine" value={counts.Karantina} color={STATUS_COLORS.Karantina} />
        <KpiCard label="Percentage Quarantine" value={`${pctQuarantine}%`} color={STATUS_COLORS.Karantina} />
      </div>

      <div className="chart-grid">
        <ChartCard title="Proportion of Release Type">
          <DonutChart data={releaseTypeData} />
        </ChartCard>
        <ChartCard title="Proportion of Quarantine Type">
          <DonutChart data={quarantineTypeData} colors={['#e8a90b', '#f0c355', '#f6dc9a', '#faedc7']} />
        </ChartCard>
      </div>

      <div className="section-title">Summary Release &amp; Quarantine</div>
      <DataTable columns={columns} rows={tableRows} />
    </div>
  )
}
