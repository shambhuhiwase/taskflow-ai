import { useEffect, useState, useCallback } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Stats from '../components/Stats.jsx';
import Filters from '../components/Filters.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskForm from '../components/TaskForm.jsx';

const defaultFilters = { search: '', status: '', priority: '', category: '', sort: 'createdAt', order: 'desc' };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [filters, setFilters] = useState(defaultFilters);
  const [applied, setApplied] = useState(defaultFilters); // debounced copy of filters
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | task object

  useEffect(() => {
    const t = setTimeout(() => setApplied(filters), 300);
    return () => clearTimeout(t);
  }, [filters]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams(Object.entries(applied).filter(([, v]) => v)).toString();
      const [t, s] = await Promise.all([api(`/tasks?${qs}`), api('/tasks/stats')]);
      setTasks(t.tasks);
      setStats(s);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [applied]);

  useEffect(() => { load(); }, [load]);

  const save = async (data) => {
    if (editing && editing !== 'new') await api(`/tasks/${editing._id}`, { method: 'PUT', body: data });
    else await api('/tasks', { method: 'POST', body: data });
    setEditing(null);
    await load();
  };
  const patch = async (id, body) => {
    try { await api(`/tasks/${id}`, { method: 'PUT', body }); await load(); }
    catch (e) { setError(e.message); }
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try { await api(`/tasks/${id}`, { method: 'DELETE' }); await load(); }
    catch (e) { setError(e.message); }
  };

  const categories = stats ? Object.keys(stats.byCategory).sort() : [];
  const filtersActive = JSON.stringify(applied) !== JSON.stringify(defaultFilters);

  return (
    <div className="app">
      <header className="topbar">
        <h1>TaskFlow AI</h1>
        <div className="row">
          <span className="muted hide-sm">Hi, {user.name}</span>
          <button className="btn ghost" onClick={logout}>Log out</button>
        </div>
      </header>

      <main>
        {stats && <Stats stats={stats} />}

        <div className="toolbar">
          <Filters filters={filters} setFilters={setFilters} categories={categories} />
          <button className="btn primary" onClick={() => setEditing('new')}>+ New task</button>
        </div>

        {error && (
          <div className="alert">
            {error} <button className="link" onClick={load}>Retry</button>
          </div>
        )}

        {loading && tasks.length === 0 ? (
          <p className="center muted">Loading tasks…</p>
        ) : tasks.length === 0 && !error ? (
          <div className="card empty">
            <h3>{filtersActive ? 'No tasks match your filters' : 'No tasks yet'}</h3>
            <p className="muted">{filtersActive ? 'Try changing or clearing the filters.' : 'Create your first task to get started.'}</p>
            {filtersActive
              ? <button className="btn ghost" onClick={() => setFilters(defaultFilters)}>Clear filters</button>
              : <button className="btn primary" onClick={() => setEditing('new')}>+ New task</button>}
          </div>
        ) : (
          <div className="grid">
            {tasks.map((t) => (
              <TaskCard key={t._id} task={t} onEdit={setEditing} onDelete={remove} onPatch={patch} />
            ))}
          </div>
        )}
      </main>

      {editing && (
        <TaskForm
          task={editing === 'new' ? null : editing}
          categories={categories}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
