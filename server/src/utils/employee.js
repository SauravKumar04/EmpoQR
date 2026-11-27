import crypto from 'node:crypto';
import QRCode from 'qrcode';
import { config } from '../config.js';

export const newPublicToken = () => crypto.randomBytes(32).toString('base64url');
export const publicUrl = (token) => `${config.publicBaseUrl}/id/${token}`;
export async function qrAssets(token) {
  const url = publicUrl(token);
  const options = { errorCorrectionLevel: 'M', margin: 4, width: 720, color: { dark: '#050b18', light: '#ffffff' } };
  return { publicUrl: url, qrPngDataUrl: await QRCode.toDataURL(url, options), qrSvg: await QRCode.toString(url, { ...options, type: 'svg' }) };
}
export function adminEmployee(employee) {
  const obj = employee.toObject ? employee.toObject({ transform: false }) : employee;
  const token = obj.publicToken;
  delete obj.publicToken;
  return { ...obj, publicUrl: publicUrl(token) };
}
export function publicEmployee(employee, requestOrigin) {
  const source = employee.toObject ? employee.toObject() : employee;
  const result = { fullName: source.fullName, idCardNumber: source.idCardNumber, designation: source.designation };
  for (const field of source.publicFields || []) {
    if (field === 'photoUrl' && source.photoUrl) result.photoUrl = new URL(source.photoUrl, requestOrigin).toString();
    else if (field !== 'photoUrl' && field in source) result[field] = source[field];
  }
  return result;
}
