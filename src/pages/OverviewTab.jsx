import { useMemo } from 'react'
import KpiCard from '../components/KpiCard'
import ChartCard from '../components/ChartCard'
import DonutChart from '../components/DonutChart'
import DivisionBarChart from '../components/DivisionBarChart'
import { countByStatus, proportionWithPercent, groupByDivisionStatus } from '../utils/aggregate'
import { STATUS_COLORS } from '../data/catalog'
import './Tabs.css'

export default function OverviewTab({ records }) {
  const counts = useMemo(() => countByStatus(records), [records])
  const totalDetermined = counts.Release + counts.Reject
  const pctRelease = totalDetermined ? ((counts.Release / totalDetermined) * 100).toFixed(2) : '0.00'

  const statusData = useMemo(
    () =>
      proportionWithPercent(
        [
          { name: 'Release', value: counts.Release },
          { name: 'Reject', value: counts.Reject },
          { name: 'Karantina', value: counts.Karantina },
          { name: 'Pending', value: counts.Pending || 0 },
        ].filter((s) => s.value > 0),
      ),
    [counts],
  )

  const divisionData = useMemo(() => groupByDivisionStatus(records), [records])

  return (
    <div className="tab-panel">
      <div className="overview-hero">
        <h1>Product Quality Status Determination</h1>
        <p>
          Prototype QA analytics dashboard rebuilt from a Data Analyst internship project. It tracks
          product release, reject, and quarantine decisions across divisions and departments, with
          filters for batch, reviewer, and product — all data below is synthetic/demo data.
        </p>
      </div>

      <div className="kpi-row">
        <KpiCard label="Total Quality Product" value={records.length} size="md" />
        <KpiCard label="Total Release" value={counts.Release} color={STATUS_COLORS.Release} />
        <KpiCard label="Total Reject" value={counts.Reject} color={STATUS_COLORS.Reject} />
        <KpiCard label="Total Quarantine" value={counts.Karantina} color={STATUS_COLORS.Karantina} />
        <KpiCard label="Awaiting Decision" value={counts.Pending || 0} color={STATUS_COLORS.Pending} />
        <KpiCard label="Percentage Release" value={`${pctRelease}%`} color={STATUS_COLORS.Release} />
      </div>

      <div className="chart-grid">
        <ChartCard title="Overall Status Distribution">
          <DonutChart
            data={statusData}
            colors={statusData.map((s) => STATUS_COLORS[s.name])}
          />
        </ChartCard>
        <ChartCard title="Status by Division">
          <DivisionBarChart data={divisionData} />
        </ChartCard>
      </div>
    </div>
  )
}
