export function InsightsPanel({ insights }) {
  return (
    <section className="insights-grid" aria-label="Automated Business Insights">
      {insights.map((item) => (
        <article key={item.title} className={`insight-item tone-${item.tone}`}>
          <div className="insight-title">{item.title}</div>
          <div className="insight-detail">{item.detail}</div>
        </article>
      ))}
    </section>
  );
}
