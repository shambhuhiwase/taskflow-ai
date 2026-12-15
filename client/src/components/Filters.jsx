export default function Filters({ filters, setFilters, categories }) {
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  return (
    <div className="filters">
      <input type="search" placeholder="Search tasks…" value={filters.search} onChange={set('search')} />
      <select value={filters.status} onChange={set('status')}>
        <option value="">All statuses</option>
        <option value="todo">To do</option>
        <option value="in-progress">In progress</option>
        <option value="done">Done</option>
      </select>
      <select value={filters.priority} onChange={set('priority')}>
        <option value="">All priorities</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <select value={filters.category} onChange={set('category')}>
        <option value="">All categories</option>
        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <select value={filters.sort} onChange={set('sort')}>
        <option value="createdAt">Sort: Newest</option>
        <option value="deadline">Sort: Deadline</option>
        <option value="priority">Sort: Priority</option>
        <option value="title">Sort: Title</option>
      </select>
      <button className="btn ghost" onClick={() => setFilters({ ...filters, order: filters.order === 'asc' ? 'desc' : 'asc' })}>
        {filters.order === 'asc' ? '↑ Asc' : '↓ Desc'}
      </button>
    </div>
  );
}
