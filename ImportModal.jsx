import { useEffect, useRef, useState } from 'react';
import { Database, FileSpreadsheet, Globe, Play, Upload, X } from 'lucide-react';
import { PRESET_DATASETS } from '../data/sampleData';
import { normalizeRecords, parseUploadedFile, runSimpleSqlFilter } from '../utils/dataParser';

export function ImportModal({
  open,
  initialTab,
  activeRows,
  onClose,
  onLoadDataset,
}) {
  const dialogRef = useRef(null);
  const fileInputRef = useRef(null);

  const [tab, setTab] = useState(initialTab || 'file');
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [sqlText, setSqlText] = useState(
    "SELECT * FROM sales_warehouse WHERE revenue >= 1500 AND region = 'North America'"
  );
  const [apiUrl, setApiUrl] = useState('');
  const [loadingApi, setLoadingApi] = useState(false);

  useEffect(() => {
    setTab(initialTab || 'file');
    setError('');
  }, [initialTab, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    try {
      const { rows } = await parseUploadedFile(file);
      onLoadDataset({
        name: file.name,
        source: `Uploaded File (${rows.length} rows)`,
        rows,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not parse file. Ensure it is a valid CSV, Excel, or JSON file.');
    }
  };

  const handleRunSql = () => {
    setError('');
    try {
      const filtered = runSimpleSqlFilter(activeRows, sqlText);
      if (filtered.length === 0) {
        setError('SQL query returned 0 rows. Adjust your WHERE conditions.');
        return;
      }
      onLoadDataset({
        name: 'SQL Query Result',
        source: `Warehouse SQL (${filtered.length} rows)`,
        rows: filtered,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Invalid SQL query.');
    }
  };

  const handleFetchApi = async (e) => {
    e.preventDefault();
    if (!apiUrl.trim()) return;
    setError('');
    setLoadingApi(true);
    try {
      const res = await fetch(apiUrl.trim());
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
      const json = await res.json();
      const arr = Array.isArray(json) ? json : json.data || json.rows || json.records || [];
      const { rows } = normalizeRecords(arr);
      if (rows.length === 0) throw new Error('Endpoint returned no tabular sales records.');
      onLoadDataset({
        name: 'REST / Database API',
        source: `${new URL(apiUrl).hostname} (${rows.length} rows)`,
        rows,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to fetch JSON endpoint.');
    } finally {
      setLoadingApi(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="modal-header">
        <h2>Import Data &amp; Connect Sources</h2>
        <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Close modal">
          <X size={16} />
        </button>
      </div>

      <div className="modal-body">
        <div className="segmented" role="tablist" aria-label="Import source tabs">
          <button
            type="button"
            role="tab"
            aria-pressed={tab === 'file'}
            onClick={() => setTab('file')}
          >
            Excel / CSV Upload
          </button>
          <button
            type="button"
            role="tab"
            aria-pressed={tab === 'database'}
            onClick={() => setTab('database')}
          >
            Database / SQL &amp; API
          </button>
          <button
            type="button"
            role="tab"
            aria-pressed={tab === 'presets'}
            onClick={() => setTab('presets')}
          >
            Sample Datasets
          </button>
        </div>

        {error && <div className="error-box">{error}</div>}

        {tab === 'file' && (
          <>
            <div
              className={`dropzone ${dragging ? 'dragging' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
            >
              <FileSpreadsheet size={34} style={{ color: 'var(--primary)', marginBottom: 8 }} />
              <div style={{ fontWeight: 700, marginBottom: 4 }}>
                Drop Excel (.xlsx, .xls), CSV, or JSON here
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-soft)', marginBottom: 12 }}>
                Columns like Date, Product, Category, Region, Units, Revenue, and Profit are auto-mapped.
              </div>
              <button type="button" className="btn btn-primary">
                <Upload size={15} />
                Browse File
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.tsv,.xlsx,.xls,.json"
                hidden
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>

            <div className="preset-card">
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Need a template CSV?</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-soft)' }}>
                  Download our formatted sales CSV and edit it in Excel before uploading.
                </div>
              </div>
              <a href="./sample-sales-data.csv" download className="btn">
                Download CSV
              </a>
            </div>
          </>
        )}

        {tab === 'database' && (
          <>
            <div className="field-group">
              <label htmlFor="sql-query-input">Query Active Warehouse (SQL WHERE Engine)</label>
              <textarea
                id="sql-query-input"
                className="sql-textarea"
                value={sqlText}
                onChange={(e) => setSqlText(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-soft)' }}>
                  Supports <code>=</code>, <code>!=</code>, <code>&gt;</code>, <code>&lt;</code>,{' '}
                  <code>LIKE</code>, <code>AND</code>, and <code>LIMIT</code>.
                </span>
                <button type="button" className="btn btn-primary" onClick={handleRunSql}>
                  <Play size={14} />
                  Execute SQL
                </button>
              </div>
            </div>

            <form className="field-group" onSubmit={handleFetchApi} style={{ paddingTop: 10, borderTop: '1px solid var(--border)' }}>
              <label htmlFor="api-endpoint-input">Connect Live Database / JSON REST Endpoint</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  id="api-endpoint-input"
                  type="url"
                  className="input-control"
                  style={{ flex: 1 }}
                  placeholder="https://api.example.com/v1/sales-orders"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                />
                <button type="submit" className="btn" disabled={loadingApi}>
                  <Globe size={15} />
                  {loadingApi ? 'Loading...' : 'Fetch JSON'}
                </button>
              </div>
            </form>
          </>
        )}

        {tab === 'presets' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {PRESET_DATASETS.map((ds) => (
              <div key={ds.id} className="preset-card">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{ds.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-soft)' }}>{ds.description}</div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    onLoadDataset({ name: ds.name, source: ds.source, rows: ds.rows });
                    onClose();
                  }}
                >
                  <Database size={14} />
                  Load
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
