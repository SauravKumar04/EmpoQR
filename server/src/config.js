import 'dotenv/config';
import path from 'node:path';

const required = ['MONGO_URI', 'JWT_SECRET'];
export const config = {
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  frontendOrigins: (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map((origin) => origin.trim().replace(/\/$/, '')).filter(Boolean),
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, ''),
  nodeEnv: process.env.NODE_ENV || 'development',
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD,
  uploadDir: path.resolve(process.env.UPLOAD_DIR || 'uploads'),
};
config.frontendUrl = config.frontendOrigins[0];
export function validateConfig() {
  const absent = required.filter((key) => !process.env[key]);
  if (absent.length) throw new Error(`Missing environment variables: ${absent.join(', ')}`);
}
