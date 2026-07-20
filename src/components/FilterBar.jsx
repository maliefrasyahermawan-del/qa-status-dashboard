import './FilterBar.css'

const FIELDS = [
  { key: 'year', label: 'Year' },
  { key: 'batchNo', label: 'No Batch' },
  { key: 'statusMutu', label: 'Status Mutu' },
  { key: 'reviewer', label: 'Reviewer' },
  { key: 'division', label: 'Division' },
  { key: 'department', label: 'Department' },
  { key: 'productType', label: 'Product Type' },
  { key: 'product', label: 'Product Name' },
]

export default function FilterBar({ filters, setFilter, resetFilters, options }) {
  const activeCount = Object.values(filters).filter(Boolean).length

  return (
    <div className="filter-bar">
      {FIELDS.map((field) =>
        field.key === 'batchNo' ? (
          <label className="filter-field" key={field.key}>
            <span>{field.label}</span>
            <input
              type="text"
              placeholder="Search batch..."
              value={filters.batchNo || ''}
              onChange={(e) => setFilter('batchNo', e.target.value)}
            />
          </label>
        ) : (
          <label className="filter-field" key={field.key}>
            <span>{field.label}</span>
            <select
              value={filters[field.key] || ''}
              onChange={(e) => setFilter(field.key, e.target.value)}
            >
              <option value="">All</option>
              {(options[field.key] || []).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        ),
      )}
      <button
        type="button"
        className="filter-reset"
        onClick={resetFilters}
        disabled={activeCount === 0}
      >
        Clear filters{activeCount ? ` (${activeCount})` : ''}
      </button>
    </div>
  )
}
