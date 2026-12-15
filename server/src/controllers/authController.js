import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import HttpError from '../utils/HttpError.js';
import ah from '../utils/asyncHandler.js';
import { signToken } from '../utils/token.js';

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

export const register = ah(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.exists({ email })) throw new HttpError(409, 'Email is already registered');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

export const login = ah(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  const ok = user && (await bcrypt.compare(req.body.password, user.password));
  if (!ok) throw new HttpError(401, 'Invalid email or password'); // same message for both cases
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

export const me = (req, res) => res.json({ user: publicUser(req.user) });
