export default function Stats({ stats }) {
  const cards = [
    ['Total', stats.total],
    ['To do', stats.todo],
    ['In progress', stats.inProgress],
    ['Done', stats.done],
    ['Overdue', stats.overdue, stats.overdue > 0 ? 'danger' : ''],
  ];
  return (
    <section className="stats">
      <div className="stat-cards">
        {cards.map(([label, value, cls]) => (
          <div key={label} className={`card stat ${cls || ''}`}>
            <span className="muted">{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="card progress-card">
        <div className="row">
          <span>Overall progress</span>
          <strong>{stats.completionRate}%</strong>
        </div>
        <div className="bar"><div style={{ width: `${stats.completionRate}%` }} /></div>
        <div className="chips">
          {['high', 'medium', 'low'].map((p) => (
            <span key={p} className={`badge ${p}`}>{p}: {stats.byPriority[p] || 0}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
