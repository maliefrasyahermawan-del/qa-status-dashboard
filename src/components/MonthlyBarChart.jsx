import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts'
import { STATUS_COLORS } from '../data/catalog'

export default function MonthlyBarChart({ data, height = 220 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ left: 0, right: 10 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e9ea" />
        <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={40} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Bar dataKey="Release" stackId="a" fill={STATUS_COLORS.Release} />
        <Bar dataKey="Reject" stackId="a" fill={STATUS_COLORS.Reject} />
      </BarChart>
    </ResponsiveContainer>
  )
}
