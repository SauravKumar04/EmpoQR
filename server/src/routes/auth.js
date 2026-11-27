import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { config } from '../config.js';
import { cookieOptions, requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.post('/login', [body('email').isEmail().normalizeEmail(), body('password').isString().isLength({ min: 1 })], async (req, res, next) => {
  try {
    if (!validationResult(req).isEmpty()) return res.status(400).json({ message: 'Enter a valid email and password.' });
    const user = await User.findOne({ email: req.body.email }).select('+password');
    if (!user || !(await bcrypt.compare(req.body.password, user.password))) return res.status(401).json({ message: 'Invalid email or password.' });
    const token = jwt.sign({ sub: user._id, email: user.email, name: user.name }, config.jwtSecret, { expiresIn: '8h' });
    res.cookie('token', token, cookieOptions).json({ user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { next(error); }
});
router.post('/logout', (_req, res) => res.clearCookie('token', cookieOptions).json({ message: 'Logged out.' }));
router.get('/me', requireAuth, async (req, res, next) => { try { const user = await User.findById(req.user.sub); if (!user) return res.status(401).json({ message: 'Session invalid.' }); res.json({ user: { id: user._id, name: user.name, email: user.email } }); } catch (e) { next(e); } });
export default router;
