import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models.js';
import { HttpError, text } from '../middleware.js';

const router = Router();
const session = (user) => ({ token: jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' }) });

function credentials(body = {}) {
  const email = text(body.email, 'Email').toLowerCase();
  const password = text(body.password, 'Password', 72);
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Email is invalid');
  if (password.length < 8) throw new HttpError(400, 'Password needs at least 8 characters');
  return { email, password };
}

router.post('/register', async (req, res) => {
  const { email, password } = credentials(req.body);
  if (await User.exists({ email })) throw new HttpError(409, 'Email is already registered');
  const user = await User.create({ email, passwordHash: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const { email, password } = credentials(req.body);
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(401, 'Wrong email or password');
  res.json(session(user));
});

export default router;
