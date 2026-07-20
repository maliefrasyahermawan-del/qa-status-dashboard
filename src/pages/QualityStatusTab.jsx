import { useMemo } from 'react'
import KpiCard from '../components/KpiCard'
import ChartCard from '../components/ChartCard'
import DonutChart from '../components/DonutChart'
import DivisionBarChart from '../components/DivisionBarChart'
import MonthlyBarChart from '../components/MonthlyBarChart'
import {
  countByStatus,
  groupCount,
  proportionWithPercent,
  groupByDivisionStatus,
  groupByMonth,
} from '../utils/aggregate'
import { STATUS_COLORS } from '../data/catalog'
import './Tabs.css'

export default function QualityStatusTab({ records }) {
  const counts = useMemo(() => countByStatus(records), [records])
  const totalDetermined = counts.Release + counts.Reject
  const pctRelease = totalDetermined ? ((counts.Release / totalDetermined) * 100).toFixed(2) : '0.00'
  const pctReject = totalDetermined ? ((counts.Reject / totalDetermined) * 100).toFixed(2) : '0.00'

  const rejectTypeData = useMemo(() => {
    const rejects = records.filter((r) => r.statusMutu === 'Reject')
    return proportionWithPercent(groupCount(rejects, 'rejectType'))
  }, [records])

  const divisionData = useMemo(() => groupByDivisionStatus(records), [records])
  const monthlyData = useMemo(() => groupByMonth(records), [records])

  return (
    <div className="tab-panel">
      <div className="kpi-row">
        <KpiCard label="Total Release" value={counts.Release} color={STATUS_COLORS.Release} />
        <KpiCard label="Total Reject" value={counts.Reject} color={STATUS_COLORS.Reject} />
        <KpiCard label="Total Quality Product" value={records.length} />
        <KpiCard label="Percentage Release" value={`${pctRelease}%`} color={STATUS_COLORS.Release} />
        <KpiCard label="Percentage Reject" value={`${pctReject}%`} color={STATUS_COLORS.Reject} />
        <KpiCard label="Total Quarantine" value={counts.Karantina} color={STATUS_COLORS.Karantina} />
      </div>

      <div className="chart-grid">
        <ChartCard title="Proportion of Reject Type">
          {rejectTypeData.length ? (
            <DonutChart data={rejectTypeData} colors={['#e0393e', '#e8776c', '#f2a49a', '#f7c9c2']} />
          ) : (
            <p style={{ fontSize: 12, color: 'var(--muted)' }}>No reject records in the current filter.</p>
          )}
        </ChartCard>
        <ChartCard title="Quality Status by Divisi / Departemen">
          <DivisionBarChart data={divisionData} />
        </ChartCard>
        <ChartCard title="Product Quality Status Determination Output" span="full">
          <MonthlyBarChart data={monthlyData} />
        </ChartCard>
      </div>
    </div>
  )
}
