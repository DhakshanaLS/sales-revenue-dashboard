import { RotateCcw, Search, X } from 'lucide-react';

const DATE_PRESETS = [
  { id: 'all', label: 'All 2026', from: '', to: '' },
  { id: 'q1', label: 'Q1', from: '2026-01-01', to: '2026-03-31' },
  { id: 'q2', label: 'Q2', from: '2026-04-01', to: '2026-06-30' },
  { id: 'q3', label: 'Q3', from: '2026-07-01', to: '2026-09-30' },
  { id: 'q4', label: 'Q4', from: '2026-10-01', to: '2026-12-31' },
  { id: 'h2', label: 'H2 (Jul–Dec)', from: '2026-07-01', to: '2026-12-31' },
];

export function SlicerBar({ options, filters, onChange, onReset }) {
  const toggleMulti = (field, value) => {
    const current = filters[field];
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    onChange({ ...filters, [field]: next });
  };

  const hasActiveFilters =
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo) ||
    Boolean(filters.search) ||
    Boolean(filters.product) ||
    filters.regions.length > 0 ||
    filters.categories.length > 0 ||
    filters.channels.length > 0 ||
    filters.segments.length > 0;

  return (
    <section className="slicer-panel" aria-label="Interactive Filters and Slicers">
      <div className="slicer-top-row">
        <div className="field-group search-wrap">
          <label htmlFor="dashboard-search">Search Orders / Products</label>
          <Search size={15} aria-hidden="true" />
          <input
            id="dashboard-search"
            type="search"
            className="input-control"
            placeholder="Filter by product, order ID, region..."
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
          />
        </div>

        <div className="field-group">
          <label htmlFor="date-from">From Date</label>
          <input
            id="date-from"
            type="date"
            className="input-control"
            value={filters.dateFrom}
            onChange={(e) => onChange({ ...filters, dateFrom: e.target.value })}
          />
        </div>

        <div className="field-group">
          <label htmlFor="date-to">To Date</label>
          <input
            id="date-to"
            type="date"
            className="input-control"
            value={filters.dateTo}
            onChange={(e) => onChange({ ...filters, dateTo: e.target.value })}
          />
        </div>

        <div className="field-group">
          <label>Quick Period Slicer</label>
          <div className="preset-pills">
            {DATE_PRESETS.map((p) => {
              const active = filters.dateFrom === p.from && filters.dateTo === p.to;
              return (
                <button
                  key={p.id}
                  type="button"
                  className="chip"
                  aria-pressed={active}
                  onClick={() => onChange({ ...filters, dateFrom: p.from, dateTo: p.to })}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {hasActiveFilters && (
          <button type="button" className="btn" onClick={onReset}>
            <RotateCcw size={14} />
            Clear All
          </button>
        )}
      </div>

      <div className="slicer-rows">
        <div className="slicer-group">
          <span className="slicer-label">Region Slicer</span>
          <div className="chip-list">
            {options.regions.map((reg) => (
              <button
                key={reg}
                type="button"
                className="chip"
                aria-pressed={filters.regions.includes(reg)}
                onClick={() => toggleMulti('regions', reg)}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        <div className="slicer-group">
          <span className="slicer-label">Category Slicer</span>
          <div className="chip-list">
            {options.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className="chip"
                aria-pressed={filters.categories.includes(cat)}
                onClick={() => toggleMulti('categories', cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="slicer-group">
          <span className="slicer-label">Sales Channel</span>
          <div className="chip-list">
            {options.channels.map((ch) => (
              <button
                key={ch}
                type="button"
                className="chip"
                aria-pressed={filters.channels.includes(ch)}
                onClick={() => toggleMulti('channels', ch)}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>

        <div className="slicer-group">
          <span className="slicer-label">Customer Segment</span>
          <div className="chip-list">
            {options.segments.map((seg) => (
              <button
                key={seg}
                type="button"
                className="chip"
                aria-pressed={filters.segments.includes(seg)}
                onClick={() => toggleMulti('segments', seg)}
              >
                {seg}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filters.product && (
        <div className="active-filter-banner">
          <span>
            Cross-filtered by Product: <strong>{filters.product}</strong>
          </span>
          <button
            type="button"
            className="chip"
            onClick={() => onChange({ ...filters, product: '' })}
          >
            <X size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Clear Product Filter
          </button>
        </div>
      )}
    </section>
  );
}
