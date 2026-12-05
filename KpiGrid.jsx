import { DollarSign, Layers, Package, ShoppingCart, TrendingDown, TrendingUp } from 'lucide-react';
import { formatCurrency, formatNumber } from '../utils/analytics';

function DeltaBadge({ value }) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return <span>Period baseline</span>;
  }
  const positive = value >= 0;
  return (
    <>
      <span className={`delta-badge ${positive ? 'delta-up' : 'delta-down'}`}>
        {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
        {positive ? '+' : ''}
        {value.toFixed(1)}%
      </span>
      <span>vs prior half</span>
    </>
  );
}

export function KpiGrid({ kpis }) {
  const cards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(kpis.totalRevenue),
      delta: kpis.revenueDeltaPct,
      icon: DollarSign,
    },
    {
      label: 'Gross Profit',
      value: formatCurrency(kpis.totalProfit),
      delta: kpis.profitDeltaPct,
      icon: TrendingUp,
      extra: `${kpis.marginPct.toFixed(1)}% margin`,
    },
    {
      label: 'Total Sales (Units)',
      value: formatNumber(kpis.totalUnits),
      delta: kpis.unitsDeltaPct,
      icon: Package,
    },
    {
      label: 'Avg Order Value',
      value: formatCurrency(kpis.avgOrderValue),
      delta: kpis.aovDeltaPct,
      icon: Layers,
    },
    {
      label: 'Total Orders',
      value: formatNumber(kpis.orderCount),
      delta: null,
      icon: ShoppingCart,
      extra: 'Filtered transactions',
    },
  ];

  return (
    <section className="kpi-grid" aria-label="Key Performance Indicators">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article key={card.label} className="kpi-card">
            <div className="kpi-header">
              <span>{card.label}</span>
              <div className="kpi-icon" aria-hidden="true">
                <Icon size={16} />
              </div>
            </div>
            <div className="kpi-value tabular-nums">{card.value}</div>
            <div className="kpi-footer">
              {card.delta !== null ? <DeltaBadge value={card.delta} /> : <span>{card.extra}</span>}
              {card.delta !== null && card.extra && <span>&bull; {card.extra}</span>}
            </div>
          </article>
        );
      })}
    </section>
  );
}
