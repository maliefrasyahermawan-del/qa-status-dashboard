import './ChartCard.css'

export default function ChartCard({ title, children, span }) {
  return (
    <div className={`chart-card${span ? ` chart-card-${span}` : ''}`}>
      <div className="chart-card-title">{title}</div>
      <div className="chart-card-body">{children}</div>
    </div>
  )
}
