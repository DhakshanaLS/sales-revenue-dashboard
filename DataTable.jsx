import { useMemo, useState } from 'react';
import { ArrowDownUp } from 'lucide-react';
import { aggregateByField, formatCurrency, formatNumber } from '../utils/analytics';

export function DataTable({ rows }) {
  const [view, setView] = useState('products'); // 'products' | 'transactions'
  const [sortBy, setSortBy] = useState('revenue');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const productSummary = useMemo(() => aggregateByField(rows, 'product'), [rows]);

  const sortedData = useMemo(() => {
    const source = view === 'products' ? productSummary : rows;
    return [...source].sort((a, b) => {
      const va = a[sortBy];
      const vb = b[sortBy];
      if (typeof va === 'number' && typeof vb === 'number') {
        return sortDir === 'asc' ? va - vb : vb - va;
      }
      return sortDir === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
  }, [view, productSummary, rows, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleRows = sortedData.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (col) => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortDir('desc');
    }
    setPage(1);
  };

  const switchView = (nextView) => {
    setView(nextView);
    setSortBy(nextView === 'products' ? 'revenue' : 'date');
    setSortDir('desc');
    setPage(1);
  };

  return (
    <section className="card table-card" aria-label="Detailed Sales Table">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            {view === 'products' ? 'Product Performance Breakdown' : 'Order Ledger'}
          </h2>
          <p className="card-subtitle">
            {sortedData.length} {view === 'products' ? 'products' : 'transactions'} matching current slicers
          </p>
        </div>
        <div className="segmented" role="group" aria-label="Table view mode">
          <button
            type="button"
            aria-pressed={view === 'products'}
            onClick={() => switchView('products')}
          >
            By Product
          </button>
          <button
            type="button"
            aria-pressed={view === 'transactions'}
            onClick={() => switchView('transactions')}
          >
            All Orders
          </button>
        </div>
      </div>

      <div className="table-scroll">
        {view === 'products' ? (
          <table>
            <thead>
              <tr>
                <th>
                  <button type="button" onClick={() => toggleSort('name')}>
                    Product <ArrowDownUp size={12} />
                  </button>
                </th>
                <th className="num">
                  <button type="button" onClick={() => toggleSort('orders')}>
                    Orders <ArrowDownUp size={12} />
                  </button>
                </th>
                <th className="num">
                  <button type="button" onClick={() => toggleSort('units')}>
                    Units Sold <ArrowDownUp size={12} />
                  </button>
                </th>
                <th className="num">
                  <button type="button" onClick={() => toggleSort('revenue')}>
                    Revenue <ArrowDownUp size={12} />
                  </button>
                </th>
                <th className="num">
                  <button type="button" onClick={() => toggleSort('profit')}>
                    Gross Profit <ArrowDownUp size={12} />
                  </button>
                </th>
                <th className="num">
                  <button type="button" onClick={() => toggleSort('marginPct')}>
                    Margin % <ArrowDownUp size={12} />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.name}>
                  <td><strong>{row.name}</strong></td>
                  <td className="num">{formatNumber(row.orders)}</td>
                  <td className="num">{formatNumber(row.units)}</td>
                  <td className="num">{formatCurrency(row.revenue)}</td>
                  <td className="num">{formatCurrency(row.profit)}</td>
                  <td className="num">{row.marginPct.toFixed(1)}%</td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 24 }}>
                    No matching products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          <table>
            <thead>
              <tr>
                <th>
                  <button type="button" onClick={() => toggleSort('orderId')}>
                    Order ID <ArrowDownUp size={12} />
                  </button>
                </th>
                <th>
                  <button type="button" onClick={() => toggleSort('date')}>
                    Date <ArrowDownUp size={12} />
                  </button>
                </th>
                <th>
                  <button type="button" onClick={() => toggleSort('product')}>
                    Product <ArrowDownUp size={12} />
                  </button>
                </th>
                <th>Category</th>
                <th>Region</th>
                <th>Channel</th>
                <th className="num">
                  <button type="button" onClick={() => toggleSort('units')}>
                    Units <ArrowDownUp size={12} />
                  </button>
                </th>
                <th className="num">
                  <button type="button" onClick={() => toggleSort('revenue')}>
                    Revenue <ArrowDownUp size={12} />
                  </button>
                </th>
                <th className="num">
                  <button type="button" onClick={() => toggleSort('profit')}>
                    Profit <ArrowDownUp size={12} />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.orderId}>
                  <td><code>{row.orderId}</code></td>
                  <td className="tabular-nums">{row.date}</td>
                  <td><strong>{row.product}</strong></td>
                  <td>{row.category}</td>
                  <td>{row.region}</td>
                  <td>{row.channel}</td>
                  <td className="num">{formatNumber(row.units)}</td>
                  <td className="num">{formatCurrency(row.revenue)}</td>
                  <td className="num">{formatCurrency(row.profit)}</td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 24 }}>
                    No matching transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="pagination">
        <span>
          Page {safePage} of {totalPages}
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
