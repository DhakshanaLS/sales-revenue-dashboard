import { BarChart3, Database, Download, Moon, Printer, Sun, Upload } from 'lucide-react';

export function Header({
  datasetName,
  datasetSource,
  totalCount,
  filteredCount,
  theme,
  onToggleTheme,
  onOpenImport,
  onExportCsv,
}) {
  return (
    <header className="top-header">
      <div className="brand-group">
        <div className="brand-icon" aria-hidden="true">
          <BarChart3 size={22} />
        </div>
        <div>
          <h1 className="brand-title">Sales &amp; Revenue Analysis Dashboard</h1>
          <div className="brand-subtitle">
            <span className="source-pill">
              <Database size={12} />
              {datasetName}
            </span>
            <span>{datasetSource}</span>
            <span className="tabular-nums">
              &bull; Showing {filteredCount} of {totalCount} records
            </span>
          </div>
        </div>
      </div>

      <div className="header-actions">
        <button type="button" className="btn btn-primary" onClick={() => onOpenImport('file')}>
          <Upload size={16} />
          Import Excel / CSV
        </button>
        <button type="button" className="btn" onClick={() => onOpenImport('database')}>
          <Database size={16} />
          Database / SQL
        </button>
        <button type="button" className="btn" onClick={onExportCsv}>
          <Download size={16} />
          Export CSV
        </button>
        <button type="button" className="btn" onClick={() => window.print()}>
          <Printer size={16} />
          Print
        </button>
        <button
          type="button"
          className="btn btn-icon"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>
      </div>
    </header>
  );
}
