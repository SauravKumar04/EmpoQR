import express from 'express';
import Employee from '../models/Employee.js';
import { publicEmployee } from '../utils/employee.js';
const router = express.Router();
router.get('/employees/:publicToken', async (req, res, next) => { try {
  const employee = await Employee.findOne({ publicToken: req.params.publicToken, isActive: true });
  if (!employee) return res.status(404).json({ message: 'This digital ID record is unavailable.' });
  res.set('X-Robots-Tag', 'noindex, nofollow').json({ employee: publicEmployee(employee, `${req.protocol}://${req.get('host')}`) });
} catch (e) { next(e); } });
export default router;
