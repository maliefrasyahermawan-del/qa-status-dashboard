import './KpiCard.css'

export default function KpiCard({ label, value, sub, color, size = 'md' }) {
  return (
    <div className={`kpi-card kpi-${size}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value" style={color ? { color } : undefined}>
        {value}
      </div>
      {sub ? <div className="kpi-sub" style={color ? { color } : undefined}>{sub}</div> : null}
    </div>
  )
}
