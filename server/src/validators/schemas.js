import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const taskBase = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().trim().max(2000),
  priority: z.enum(['low', 'medium', 'high']),
  status: z.enum(['todo', 'in-progress', 'done']),
  category: z.string().trim().min(1).max(40),
  deadline: z.preprocess((v) => (v === '' || v == null ? null : v), z.coerce.date().nullable()),
  subtasks: z
    .array(z.object({ title: z.string().trim().min(1).max(200), done: z.boolean().optional() }))
    .max(30),
});

export const createTaskSchema = taskBase.partial().required({ title: true });
export const updateTaskSchema = taskBase.partial();

export const aiSchema = z.object({
  mode: z.enum(['describe', 'breakdown']),
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().trim().max(2000).optional(),
});
