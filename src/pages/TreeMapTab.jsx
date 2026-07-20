import { useMemo } from 'react'
import ChartCard from '../components/ChartCard'
import TreeMapView from '../components/TreeMapView'
import { buildTreeMapData } from '../utils/aggregate'
import './Tabs.css'

export default function TreeMapTab({ records }) {
  const treeData = useMemo(() => buildTreeMapData(records), [records])

  return (
    <div className="tab-panel">
      <ChartCard title="Status Mutu → Division → Department → Product Type → Product Name">
        {treeData.length ? (
          <TreeMapView data={treeData} height={480} />
        ) : (
          <p style={{ fontSize: 12, color: 'var(--muted)' }}>No records match the current filters.</p>
        )}
      </ChartCard>
    </div>
  )
}
