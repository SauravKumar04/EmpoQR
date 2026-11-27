import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config, validateConfig } from './config.js';
import authRoutes from './routes/auth.js';
import employeeRoutes from './routes/employees.js';
import publicRoutes from './routes/public.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { bootstrapAdmin } from './utils/bootstrapAdmin.js';
validateConfig();
await mongoose.connect(config.mongoUri);
await bootstrapAdmin();
const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin(origin, callback) {
    // Requests without an Origin are server-to-server or direct navigations.
    if (!origin || config.frontendOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '100kb' })); app.use(cookieParser());
app.use('/uploads', express.static(config.uploadDir, { maxAge: config.nodeEnv === 'production' ? '7d' : 0 }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false }));
app.use('/api/public', rateLimit({ windowMs: 15 * 60 * 1000, limit: 80, standardHeaders: 'draft-8', legacyHeaders: false }), publicRoutes);
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false }), authRoutes);
app.use('/api/employees', employeeRoutes);
app.use(notFound); app.use(errorHandler);
app.listen(config.port, () => console.log(`API listening on ${config.port}`));
