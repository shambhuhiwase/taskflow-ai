import Task from '../models/Task.js';
import HttpError from '../utils/HttpError.js';
import ah from '../utils/asyncHandler.js';

const SORTS = ['createdAt', 'deadline', 'title', 'priority'];
const RANK = { high: 3, medium: 2, low: 1 };
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Every query below includes `user: req.user._id`, so users can only touch their own tasks.
export const listTasks = ah(async (req, res) => {
  const { search, status, priority, category, sort = 'createdAt', order = 'desc' } = req.query;
  const q = { user: req.user._id };
  if (['todo', 'in-progress', 'done'].includes(status)) q.status = status;
  if (['low', 'medium', 'high'].includes(priority)) q.priority = priority;
  if (typeof category === 'string' && category) q.category = category;
  if (typeof search === 'string' && search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim().slice(0, 100)), 'i');
    q.$or = [{ title: rx }, { description: rx }];
  }
  const key = SORTS.includes(sort) ? sort : 'createdAt';
  const dir = order === 'asc' ? 1 : -1;
  const tasks = await Task.find(q)
    .sort(key === 'priority' ? { createdAt: -1 } : { [key]: dir })
    .limit(500)
    .lean();
  if (key === 'priority') tasks.sort((a, b) => (RANK[a.priority] - RANK[b.priority]) * dir);
  res.json({ tasks });
});

export const getStats = ah(async (req, res) => {
  const user = req.user._id;
  const group = (field) =>
    Task.aggregate([{ $match: { user } }, { $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  const toMap = (rows) => Object.fromEntries(rows.map((r) => [r._id, r.count]));
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);

  const [s, p, c, overdue] = await Promise.all([
    group('status'),
    group('priority'),
    group('category'),
    Task.countDocuments({ user, status: { $ne: 'done' }, deadline: { $lt: startOfToday } }),
  ]);
  const byStatus = toMap(s);
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  const done = byStatus.done || 0;
  res.json({
    total,
    done,
    inProgress: byStatus['in-progress'] || 0,
    todo: byStatus.todo || 0,
    overdue,
    completionRate: total ? Math.round((done / total) * 100) : 0,
    byPriority: toMap(p),
    byCategory: toMap(c),
  });
});

export const getTask = ah(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) throw new HttpError(404, 'Task not found');
  res.json({ task });
});

export const createTask = ah(async (req, res) => {
  const task = await Task.create({ ...req.body, user: req.user._id });
  res.status(201).json({ task });
});

export const updateTask = ah(async (req, res) => {
  const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, {
    new: true,
    runValidators: true,
  });
  if (!task) throw new HttpError(404, 'Task not found');
  res.json({ task });
});

export const deleteTask = ah(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) throw new HttpError(404, 'Task not found');
  res.json({ message: 'Task deleted' });
});
