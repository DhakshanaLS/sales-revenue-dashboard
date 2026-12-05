import { useMemo, useState } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { aggregateByField, aggregateTimeSeries, formatCurrency } from '../utils/analytics';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const PALETTE = ['#2563eb', '#4f46e5', '#059669', '#d97706', '#e11d48', '#0891b2', '#7c3aed'];

export function ChartsGrid({ rows, theme, filters, onUpdateFilters }) {
  const [granularity, setGranularity] = useState('month');
  const [trendMode, setTrendMode] = useState('line');
  const [topN, setTopN] = useState(6);

  const isDark = theme === 'dark';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.07)';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const legendColor = isDark ? '#cbd5e1' : '#334155';

  const series = useMemo(() => aggregateTimeSeries(rows, granularity), [rows, granularity]);
  const topProducts = useMemo(() => aggregateByField(rows, 'product').slice(0, topN), [rows, topN]);
  const categories = useMemo(() => aggregateByField(rows, 'category'), [rows]);
  const regions = useMemo(() => aggregateByField(rows, 'region'), [rows]);

  const trendData = {
    labels: series.map((s) => s.label),
    datasets: [
      {
        label: 'Revenue',
        data: series.map((s) => s.revenue),
        borderColor: '#2563eb',
        backgroundColor: trendMode === 'line' ? 'rgba(37, 99, 235, 0.14)' : 'rgba(37, 99, 235, 0.85)',
        fill: trendMode === 'line',
        tension: 0.32,
        borderRadius: 6,
      },
      {
        label: 'Gross Profit',
        data: series.map((s) => s.profit),
        borderColor: '#059669',
        backgroundColor: trendMode === 'line' ? 'rgba(5, 150, 105, 0.1)' : 'rgba(5, 150, 105, 0.82)',
        fill: trendMode === 'line',
        tension: 0.32,
        borderRadius: 6,
      },
    ],
  };

  const currencyTooltip = {
    callbacks: {
      label: (ctx) => {
        const val = ctx.parsed.y ?? ctx.parsed.x ?? ctx.parsed;
        return `${ctx.dataset.label || ctx.label}: ${formatCurrency(val)}`;
      },
    },
  };

  const commonScales = {
    x: { grid: { display: false }, ticks: { color: tickColor } },
    y: {
      grid: { color: gridColor },
      ticks: {
        color: tickColor,
        callback: (v) => formatCurrency(v, true),
      },
    },
  };

  const productData = {
    labels: topProducts.map((p) => (p.name.length > 24 ? `${p.name.slice(0, 22)}...` : p.name)),
    datasets: [
      {
        label: 'Revenue',
        data: topProducts.map((p) => p.revenue),
        backgroundColor: topProducts.map((p) =>
          filters.product && filters.product !== p.name
            ? 'rgba(148, 163, 184, 0.35)'
            : '#2563eb'
        ),
        borderRadius: 6,
      },
    ],
  };

  const categoryData = {
    labels: categories.map((c) => c.name),
    datasets: [
      {
        label: 'Category Revenue',
        data: categories.map((c) => c.revenue),
        backgroundColor: categories.map((_, idx) => PALETTE[idx % PALETTE.length]),
        borderWidth: 2,
        borderColor: isDark ? '#111827' : '#ffffff',
      },
    ],
  };

  const regionData = {
    labels: regions.map((r) => r.name),
    datasets: [
      {
        label: 'Revenue',
        data: regions.map((r) => r.revenue),
        backgroundColor: '#4f46e5',
        borderRadius: 6,
      },
      {
        label: 'Gross Profit',
        data: regions.map((r) => r.profit),
        backgroundColor: '#10b981',
        borderRadius: 6,
      },
    ],
  };

  return (
    <section className="charts-grid" aria-label="Interactive Revenue Charts">
      {/* Revenue & Profit Trend */}
      <article className="card chart-card span-8">
        <div className="card-header">
          <div>
            <h2 className="card-title">Revenue &amp; Profit Trends</h2>
            <p className="card-subtitle">Compare revenue trajectory and gross profit over time</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <div className="segmented" role="group" aria-label="Time granularity">
              {['week', 'month', 'quarter'].map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={granularity === g}
                  onClick={() => setGranularity(g)}
                >
                  {g[0].toUpperCase() + g.slice(1)}
                </button>
              ))}
            </div>
            <div className="segmented" role="group" aria-label="Chart type">
              <button
                type="button"
                aria-pressed={trendMode === 'line'}
                onClick={() => setTrendMode('line')}
              >
                Area
              </button>
              <button
                type="button"
                aria-pressed={trendMode === 'bar'}
                onClick={() => setTrendMode('bar')}
              >
                Bar
              </button>
            </div>
          </div>
        </div>
        <div className="chart-canvas-wrap">
          {trendMode === 'line' ? (
            <Line
              data={trendData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                  legend: { labels: { color: legendColor, usePointStyle: true } },
                  tooltip: currencyTooltip,
                },
                scales: commonScales,
              }}
            />
          ) : (
            <Bar
              data={trendData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                  legend: { labels: { color: legendColor, usePointStyle: true } },
                  tooltip: currencyTooltip,
                },
                scales: commonScales,
              }}
            />
          )}
        </div>
      </article>

      {/* Revenue by Category */}
      <article className="card chart-card span-4">
        <div className="card-header">
          <div>
            <h2 className="card-title">Category Share</h2>
            <p className="card-subtitle">Click a slice to toggle category filter</p>
          </div>
        </div>
        <div className="chart-canvas-wrap">
          <Doughnut
            data={categoryData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              cutout: '62%',
              onClick: (_, elements) => {
                if (!elements.length) return;
                const cat = categories[elements[0].index]?.name;
                if (!cat) return;
                const exists = filters.categories.includes(cat);
                onUpdateFilters({
                  ...filters,
                  categories: exists
                    ? filters.categories.filter((c) => c !== cat)
                    : [...filters.categories, cat],
                });
              },
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: { color: legendColor, usePointStyle: true, padding: 14 },
                },
                tooltip: currencyTooltip,
              },
            }}
          />
        </div>
      </article>

      {/* Top Performing Products */}
      <article className="card chart-card span-6">
        <div className="card-header">
          <div>
            <h2 className="card-title">Top-Performing Products</h2>
            <p className="card-subtitle">Click any bar to cross-filter dashboard by product</p>
          </div>
          <div className="segmented" role="group" aria-label="Top N products">
            {[5, 6, 10].map((n) => (
              <button key={n} type="button" aria-pressed={topN === n} onClick={() => setTopN(n)}>
                Top {n}
              </button>
            ))}
          </div>
        </div>
        <div className="chart-canvas-wrap">
          <Bar
            data={productData}
            options={{
              indexAxis: 'y',
              responsive: true,
              maintainAspectRatio: false,
              onClick: (_, elements) => {
                if (!elements.length) return;
                const prod = topProducts[elements[0].index]?.name;
                if (!prod) return;
                onUpdateFilters({
                  ...filters,
                  product: filters.product === prod ? '' : prod,
                });
              },
              plugins: {
                legend: { display: false },
                tooltip: {
                  callbacks: {
                    label: (ctx) => {
                      const item = topProducts[ctx.dataIndex];
                      return `${formatCurrency(item.revenue)} (${item.units} units, ${item.marginPct.toFixed(1)}% margin)`;
                    },
                  },
                },
              },
              scales: {
                x: {
                  grid: { color: gridColor },
                  ticks: { color: tickColor, callback: (v) => formatCurrency(v, true) },
                },
                y: { grid: { display: false }, ticks: { color: tickColor } },
              },
            }}
          />
        </div>
      </article>

      {/* Regional Performance */}
      <article className="card chart-card span-6">
        <div className="card-header">
          <div>
            <h2 className="card-title">Regional Revenue &amp; Margin</h2>
            <p className="card-subtitle">Click a region bar to toggle regional slicer</p>
          </div>
        </div>
        <div className="chart-canvas-wrap">
          <Bar
            data={regionData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              onClick: (_, elements) => {
                if (!elements.length) return;
                const reg = regions[elements[0].index]?.name;
                if (!reg) return;
                const exists = filters.regions.includes(reg);
                onUpdateFilters({
                  ...filters,
                  regions: exists
                    ? filters.regions.filter((r) => r !== reg)
                    : [...filters.regions, reg],
                });
              },
              plugins: {
                legend: { labels: { color: legendColor, usePointStyle: true } },
                tooltip: currencyTooltip,
              },
              scales: commonScales,
            }}
          />
        </div>
      </article>
    </section>
  );
}
