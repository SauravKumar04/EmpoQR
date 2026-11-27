import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { body, validationResult } from 'express-validator';
import Employee, { publicFieldValues } from '../models/Employee.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadPhoto } from '../middleware/upload.js';
import { adminEmployee, newPublicToken, qrAssets } from '../utils/employee.js';
import { config } from '../config.js';

const router = express.Router();
const validEmployee = [
  body('idCardNumber').trim().notEmpty().isLength({ max: 60 }), body('fullName').trim().notEmpty().isLength({ max: 120 }), body('designation').trim().notEmpty().isLength({ max: 120 }),
  body('fatherName').trim().notEmpty().isLength({ max: 120 }), body('phoneNumber').trim().notEmpty().matches(/^[+0-9()\-\s]{7,25}$/), body('dateOfBirth').isISO8601().toDate(),
  body('bloodGroup').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']), body('address').trim().notEmpty().isLength({ max: 500 }),
  body('publicFields').optional().customSanitizer((v) => typeof v === 'string' ? JSON.parse(v) : v).isArray().custom((list) => list.every((f) => publicFieldValues.includes(f))),
];
const check = (req, res) => { const issues = validationResult(req); if (!issues.isEmpty()) { res.status(400).json({ message: issues.array()[0].msg || 'Please check the form fields.' }); return false; } return true; };
const input = (req) => ({ idCardNumber: req.body.idCardNumber, fullName: req.body.fullName, designation: req.body.designation, fatherName: req.body.fatherName, phoneNumber: req.body.phoneNumber, dateOfBirth: req.body.dateOfBirth, bloodGroup: req.body.bloodGroup, address: req.body.address, publicFields: req.body.publicFields || ['fullName', 'idCardNumber', 'designation'] });

router.use(requireAuth);
router.post('/', uploadPhoto.single('photo'), validEmployee, async (req, res, next) => { try {
  if (!check(req, res)) return;
  const employee = await Employee.create({ ...input(req), photoUrl: req.file ? `/uploads/${req.file.filename}` : null, publicToken: newPublicToken(), createdBy: req.user.sub });
  res.status(201).json({ employee: adminEmployee(employee), ...(await qrAssets(employee.publicToken)) });
} catch (e) { next(e); } });
router.get('/', async (req, res, next) => { try {
  const query = req.query.search?.trim(); const filter = query ? { $or: [{ fullName: new RegExp(query, 'i') }, { designation: new RegExp(query, 'i') }, { idCardNumber: new RegExp(query, 'i') }] } : {};
  const employees = await Employee.find(filter).select('+publicToken').sort({ createdAt: -1 });
  res.json({ employees: employees.map(adminEmployee) });
} catch (e) { next(e); } });
router.get('/:id', async (req, res, next) => { try { const employee = await Employee.findById(req.params.id).select('+publicToken'); if (!employee) return res.status(404).json({ message: 'Employee not found.' }); res.json({ employee: adminEmployee(employee), ...(await qrAssets(employee.publicToken)) }); } catch (e) { next(e); } });
router.put('/:id', uploadPhoto.single('photo'), validEmployee, async (req, res, next) => { try {
  if (!check(req, res)) return; const employee = await Employee.findById(req.params.id).select('+publicToken'); if (!employee) return res.status(404).json({ message: 'Employee not found.' });
  const oldPhoto = employee.photoUrl; Object.assign(employee, input(req)); if (req.file) employee.photoUrl = `/uploads/${req.file.filename}`; await employee.save();
  if (req.file && oldPhoto) fs.unlink(path.join(config.uploadDir, path.basename(oldPhoto))).catch(() => {});
  res.json({ employee: adminEmployee(employee), ...(await qrAssets(employee.publicToken)) });
} catch (e) { next(e); } });
router.patch('/:id/status', body('isActive').isBoolean().toBoolean(), async (req, res, next) => { try { if (!check(req, res)) return; const employee = await Employee.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true }).select('+publicToken'); if (!employee) return res.status(404).json({ message: 'Employee not found.' }); res.json({ employee: adminEmployee(employee) }); } catch (e) { next(e); } });
router.delete('/:id', async (req, res, next) => { try { const employee = await Employee.findByIdAndDelete(req.params.id); if (!employee) return res.status(404).json({ message: 'Employee not found.' }); if (employee.photoUrl) fs.unlink(path.join(config.uploadDir, path.basename(employee.photoUrl))).catch(() => {}); res.json({ message: 'Employee deleted.' }); } catch (e) { next(e); } });
export default router;
