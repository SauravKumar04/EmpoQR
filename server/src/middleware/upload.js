import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';
import multer from 'multer';
import { config } from '../config.js';

fs.mkdirSync(config.uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: config.uploadDir,
  filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
});
const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const uploadPhoto = multer({ storage, limits: { fileSize: 3 * 1024 * 1024 }, fileFilter: (_req, file, cb) => cb(allowed.has(file.mimetype) ? null : new Error('Only JPG, PNG, and WebP images are allowed.'), allowed.has(file.mimetype)) });
