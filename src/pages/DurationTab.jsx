import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'
import KpiCard from '../components/KpiCard'
import ChartCard from '../components/ChartCard'
import { averageDuration } from '../utils/aggregate'
import { STATUS_MUTU, STATUS_COLORS } from '../data/catalog'
import './Tabs.css'

export default function DurationTab({ records }) {
  const overall = useMemo(() => averageDuration(records), [records])

  const byStatus = useMemo(
    () =>
      STATUS_MUTU.map((status) => ({
        name: status,
        days: Number(averageDuration(records.filter((r) => r.statusMutu === status)).toFixed(1)),
      })),
    [records],
  )

  return (
    <div className="tab-panel">
      <div className="kpi-row">
        <KpiCard label="Average Processing Duration" value={`${overall.toFixed(1)} days`} />
        {byStatus.map((s) => (
          <KpiCard
            key={s.name}
            label={`Avg Duration — ${s.name}`}
            value={`${s.days} days`}
            color={STATUS_COLORS[s.name]}
          />
        ))}
      </div>

      <ChartCard title="Average Duration by Status Mutu (days)">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={byStatus} margin={{ left: 0, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e9ea" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="days">
              {byStatus.map((s) => (
                <Cell key={s.name} fill={STATUS_COLORS[s.name]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}
