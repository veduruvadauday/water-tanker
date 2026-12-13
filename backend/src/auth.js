import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();
const secret = process.env.JWT_SECRET || 'development-secret';
export const sign = (admin) => jwt.sign({ id: admin.id, email: admin.email }, secret, { expiresIn: '8h' });
export function requireAdmin(req, res, next) { try { req.admin = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), secret); next(); } catch { res.status(401).json({ message: 'Please sign in as an administrator.' }); } }
