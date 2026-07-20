import { Treemap, ResponsiveContainer, Tooltip } from 'recharts'

function CustomContent({ x, y, width, height, name, depth, fill }) {
  if (width < 2 || height < 2) return null
  const showLabel = width > 46 && height > 16
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        style={{
          fill: fill || '#0e6b6b',
          fillOpacity: Math.max(0.35, 1 - depth * 0.16),
          stroke: '#fff',
          strokeWidth: 1.5,
        }}
      />
      {showLabel ? (
        <text
          x={x + 6}
          y={y + 16}
          fontSize={depth <= 1 ? 12 : 10}
          fontWeight={depth <= 1 ? 700 : 500}
          fill="#fff"
        >
          {name}
        </text>
      ) : null}
    </g>
  )
}

export default function TreeMapView({ data, height = 420 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <Treemap
        data={data}
        dataKey="size"
        nameKey="name"
        stroke="#fff"
        content={<CustomContent />}
        isAnimationActive={false}
      >
        <Tooltip formatter={(value) => [value, 'Total']} />
      </Treemap>
    </ResponsiveContainer>
  )
}
