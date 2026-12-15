import { useState } from 'react';
import AiPanel from './AiPanel.jsx';

export default function TaskForm({ task, categories, onSave, onClose }) {
  const [f, setF] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    status: task?.status || 'todo',
    category: task?.category || 'General',
    deadline: task?.deadline ? task.deadline.slice(0, 10) : '',
    subtasks: task?.subtasks?.map(({ title, done }) => ({ title, done })) || [],
  });
  const [newStep, setNewStep] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const addStep = () => {
    if (!newStep.trim()) return;
    setF((p) => ({ ...p, subtasks: [...p.subtasks, { title: newStep.trim(), done: false }] }));
    setNewStep('');
  };
  const addSteps = (steps) =>
    setF((p) => ({ ...p, subtasks: [...p.subtasks, ...steps.map((title) => ({ title, done: false }))].slice(0, 30) }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFieldErrors({});
    try {
      await onSave({ ...f, category: f.category || 'General', deadline: f.deadline || null });
    } catch (err) {
      setError(err.message);
      setFieldErrors(Object.fromEntries((err.errors || []).map((x) => [x.field, x.message])));
      setBusy(false);
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="card modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="row">
          <h2>{task ? 'Edit task' : 'New task'}</h2>
          <button type="button" className="btn ghost" onClick={onClose}>✕</button>
        </div>
        {error && <div className="alert">{error}</div>}

        <label>
          Title
          <input value={f.title} onChange={set('title')} maxLength={120} required />
          {fieldErrors.title && <small className="err">{fieldErrors.title}</small>}
        </label>
        <label>
          Description
          <textarea rows={3} value={f.description} onChange={set('description')} maxLength={2000} />
        </label>

        <AiPanel
          title={f.title}
          description={f.description}
          onUseDescription={(d) => setF((p) => ({ ...p, description: d }))}
          onAddSteps={addSteps}
        />

        <div className="form-grid">
          <label>Priority
            <select value={f.priority} onChange={set('priority')}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </label>
          <label>Status
            <select value={f.status} onChange={set('status')}>
              <option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option>
            </select>
          </label>
          <label>Category
            <input list="cats" value={f.category} onChange={set('category')} maxLength={40} />
            <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          </label>
          <label>Deadline
            <input type="date" value={f.deadline} onChange={set('deadline')} />
          </label>
        </div>

        <div>
          <strong>Subtasks</strong>
          {f.subtasks.map((s, i) => (
            <div key={i} className="row subtask-row">
              <span>{s.title}</span>
              <button type="button" className="btn ghost" onClick={() => setF((p) => ({ ...p, subtasks: p.subtasks.filter((_, j) => j !== i) }))}>Remove</button>
            </div>
          ))}
          <div className="row">
            <input placeholder="Add a step…" value={newStep} onChange={(e) => setNewStep(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addStep(); } }} />
            <button type="button" className="btn ghost" onClick={addStep}>Add</button>
          </div>
        </div>

        <div className="row end">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save task'}</button>
        </div>
      </form>
    </div>
  );
}
