const fmt = (d) => new Date(d).toLocaleDateString(undefined, { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });

export default function TaskCard({ task, onEdit, onDelete, onPatch }) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const overdue = task.deadline && task.status !== 'done' && new Date(task.deadline) < today;
  const doneCount = task.subtasks.filter((s) => s.done).length;

  const toggle = (i) =>
    onPatch(task._id, {
      subtasks: task.subtasks.map((s, j) => ({ title: s.title, done: j === i ? !s.done : s.done })),
    });

  return (
    <article className={`card task ${task.status === 'done' ? 'is-done' : ''}`}>
      <div className="row">
        <h3>{task.title}</h3>
        <span className={`badge ${task.priority}`}>{task.priority}</span>
      </div>
      {task.description && <p className="muted">{task.description}</p>}

      <div className="chips">
        <span className="badge neutral">{task.category}</span>
        {task.deadline && <span className={`badge ${overdue ? 'high' : 'neutral'}`}>{overdue ? 'Overdue · ' : 'Due '}{fmt(task.deadline)}</span>}
      </div>

      {task.subtasks.length > 0 && (
        <div className="subtasks">
          <small className="muted">{doneCount}/{task.subtasks.length} steps</small>
          <div className="bar small"><div style={{ width: `${(doneCount / task.subtasks.length) * 100}%` }} /></div>
          {task.subtasks.map((s, i) => (
            <label key={s._id || i} className="check">
              <input type="checkbox" checked={s.done} onChange={() => toggle(i)} />
              <span className={s.done ? 'strike' : ''}>{s.title}</span>
            </label>
          ))}
        </div>
      )}

      <div className="row actions">
        <select value={task.status} onChange={(e) => onPatch(task._id, { status: e.target.value })}>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <div>
          <button className="btn ghost" onClick={() => onEdit(task)}>Edit</button>
          <button className="btn danger" onClick={() => onDelete(task._id)}>Delete</button>
        </div>
      </div>
    </article>
  );
}
