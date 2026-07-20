import { useCallback, useEffect, useMemo, useState } from 'react'
import FilterBar from './components/FilterBar'
import ExportButtons from './components/ExportButtons'
import OverviewTab from './pages/OverviewTab'
import QualityStatusTab from './pages/QualityStatusTab'
import SummaryRejectTab from './pages/SummaryRejectTab'
import SummaryReleaseTab from './pages/SummaryReleaseTab'
import TreeMapTab from './pages/TreeMapTab'
import DurationTab from './pages/DurationTab'
import DecisionsTab from './pages/DecisionsTab'
import NewBatchTab from './pages/NewBatchTab'
import ImportTab from './pages/ImportTab'
import LoginPage from './pages/LoginPage'
import { useAuth } from './auth/AuthContext'
import { api } from './api/client'
import { applyFilters, uniqueSorted } from './utils/aggregate'
import './App.css'

const TABS = [
  { key: 'overview', label: 'Overview Status', Component: OverviewTab },
  { key: 'quality', label: 'Quality Status', Component: QualityStatusTab },
  { key: 'reject', label: 'Summary Reject', Component: SummaryRejectTab },
  { key: 'release', label: 'Summary Release', Component: SummaryReleaseTab },
  { key: 'treemap', label: 'Tree Map', Component: TreeMapTab },
  { key: 'duration', label: 'Duration', Component: DurationTab },
  { key: 'decisions', label: 'Decisions', Component: DecisionsTab },
  { key: 'new-batch', label: 'New Batch', Component: NewBatchTab },
  { key: 'import', label: 'Import', Component: ImportTab },
]

const EMPTY_FILTERS = {
  year: '',
  batchNo: '',
  statusMutu: '',
  reviewer: '',
  division: '',
  department: '',
  productType: '',
  product: '',
}

function parseBatch(row) {
  return {
    ...row,
    releaseDate: new Date(row.releaseDate),
    closeDevDate: row.closeDevDate ? new Date(row.closeDevDate) : null,
    decidedAt: row.decidedAt ? new Date(row.decidedAt) : null,
    durationDays: row.durationDays ?? null,
  }
}

function formatLastUpdate(d) {
  if (!d) return '—'
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function App() {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchBatches = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { batches: rows } = await api.listBatches()
      setBatches(rows.map(parseBatch))
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [logout])

  useEffect(() => {
    if (user) fetchBatches()
  }, [user, fetchBatches])

  const filteredRecords = useMemo(() => applyFilters(batches, filters), [batches, filters])

  // Division -> Department -> Product Type -> Product Name form a hierarchy, so each
  // level's options are scoped to whatever is already picked upstream — picking a
  // Division narrows Department, picking a Department narrows Product Type, etc.
  const options = useMemo(() => {
    const scopedToDivision = filters.division ? batches.filter((r) => r.division === filters.division) : batches
    const scopedToDepartment = filters.department
      ? scopedToDivision.filter((r) => r.department === filters.department)
      : scopedToDivision
    const scopedToProductType = filters.productType
      ? scopedToDepartment.filter((r) => r.productType === filters.productType)
      : scopedToDepartment

    return {
      year: Array.from(new Set(batches.map((r) => String(r.releaseDate.getFullYear())))).sort(),
      statusMutu: uniqueSorted(batches, 'statusMutu'),
      reviewer: uniqueSorted(batches, 'reviewer').filter(Boolean),
      division: uniqueSorted(batches, 'division'),
      department: uniqueSorted(scopedToDivision, 'department'),
      productType: uniqueSorted(scopedToDepartment, 'productType'),
      product: uniqueSorted(scopedToProductType, 'product'),
    }
  }, [batches, filters.division, filters.department, filters.productType])

  const CASCADE_ORDER = ['division', 'department', 'productType', 'product']

  function setFilter(key, value) {
    setFilters((prev) => {
      const next = { ...prev, [key]: value }
      const cascadeIndex = CASCADE_ORDER.indexOf(key)
      if (cascadeIndex !== -1) {
        // Changing a level invalidates any narrower selection below it.
        for (const downstream of CASCADE_ORDER.slice(cascadeIndex + 1)) next[downstream] = ''
      }
      return next
    })
  }

  function resetFilters() {
    setFilters(EMPTY_FILTERS)
  }

  if (!user) return <LoginPage />

  const lastUpdate = batches.reduce((max, r) => (!max || r.releaseDate > max ? r.releaseDate : max), null)
  const ActiveComponent = TABS.find((t) => t.key === activeTab)?.Component ?? OverviewTab

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-title">
          <span className="app-header-brand">QA Analytics</span>
          <h1>Penetapan Status Mutu Produk</h1>
        </div>
        <div className="app-header-right">
          <span className="app-header-meta">Last Update: {formatLastUpdate(lastUpdate)}</span>
          <span className="app-header-user">
            {user.fullName} <span className="app-header-role">{user.role}</span>
          </span>
          <button type="button" className="app-header-logout" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <nav className="app-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`app-tab${activeTab === tab.key ? ' app-tab-active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="app-main">
        <FilterBar filters={filters} setFilter={setFilter} resetFilters={resetFilters} options={options} />
        <ExportButtons records={filteredRecords} />
        {error ? <div className="app-error">Failed to load batches: {error}</div> : null}
        {loading ? (
          <div className="app-loading">Loading batches…</div>
        ) : (
          <ActiveComponent records={filteredRecords} onRefresh={fetchBatches} currentUser={user} />
        )}
      </main>
    </div>
  )
}
