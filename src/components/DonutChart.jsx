import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const PALETTE = ['#0e6b6b', '#e0393e', '#e8a90b', '#3d8bd4', '#8c54c9', '#2fae7e', '#d97706', '#64748b']

export default function DonutChart({ data, height = 220, colors }) {
  const palette = colors || PALETTE
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="55%"
          outerRadius="85%"
          paddingAngle={1}
        >
          {data.map((entry, i) => (
            <Cell key={entry.name} fill={palette[i % palette.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value, name) => [value, name]} />
        <Legend
          layout="vertical"
          align="right"
          verticalAlign="middle"
          wrapperStyle={{ fontSize: 11, lineHeight: '18px' }}
          formatter={(value) => {
            const item = data.find((d) => d.name === value)
            const pct = item ? item.percent.toFixed(2) : '0.00'
            return `${value} — ${item ? item.value : 0} (${pct}%)`
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
