import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { pool } from './db.js';
import { sign, requireAdmin } from './auth.js';
import { notifyBooking } from './mailer.js';
dotenv.config();
const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());
async function getSettings() { const [rows] = await pool.query('SELECT * FROM settings WHERE id=1'); return rows[0] || { max_orders_per_day: 8, working_days: JSON.stringify([1,2,3,4,5,6]), notification_email: '', sender_email: '', email_notifications: true }; }
app.get('/api/availability', async (req, res) => { const s = await getSettings(); const [rows] = await pool.query('SELECT DATE_FORMAT(appointment_date, "%Y-%m-%d") appointment_date, COUNT(*) count FROM appointments WHERE status <> "cancelled" GROUP BY appointment_date'); res.json({ settings: { ...s, working_days: typeof s.working_days === 'string' ? JSON.parse(s.working_days) : s.working_days }, booked: rows }); });
app.post('/api/appointments', async (req, res) => {
  const { customerName, phone, appointmentDate, appointmentTime, overheadTanks, undergroundTanks, tankType, address, latitude, longitude } = req.body;
  if (!customerName || !phone || !appointmentDate || !appointmentTime || !address || !tankType || latitude === undefined || latitude === '' || longitude === undefined || longitude === '') return res.status(400).json({ message: 'Please complete all required fields and capture your current location.' });
  const s = await getSettings(); const [year, month, date] = appointmentDate.split('-').map(Number); const day = new Date(Date.UTC(year, month - 1, date)).getUTCDay(); const working = typeof s.working_days === 'string' ? JSON.parse(s.working_days) : s.working_days;
  if (!working.includes(day)) return res.status(400).json({ message: 'That date is outside our working days.' });
  const [countRows] = await pool.query('SELECT COUNT(*) count FROM appointments WHERE appointment_date=? AND status <> "cancelled"', [appointmentDate]);
  if (countRows[0].count >= s.max_orders_per_day) return res.status(409).json({ message: 'That day is fully booked. Please choose another date.' });
  const [result] = await pool.query('INSERT INTO appointments (customer_name,phone,appointment_date,appointment_time,overhead_tanks,underground_tanks,tank_type,address,latitude,longitude) VALUES (?,?,?,?,?,?,?,?,?,?)', [customerName, phone, appointmentDate, appointmentTime, Number(overheadTanks || 0), Number(undergroundTanks || 0), tankType, address, latitude || null, longitude || null]);
  const appointment = { id: result.insertId, customer_name: customerName, phone, appointment_date: appointmentDate, appointment_time: appointmentTime, overhead_tanks: overheadTanks || 0, underground_tanks: undergroundTanks || 0, tank_type: tankType, address };
  try { await notifyBooking(appointment, s); } catch (error) { console.error('Email notification failed:', error.message); }
  res.status(201).json({ message: 'Your cleaning appointment is booked.', appointment });
});
app.post('/api/admin/login', async (req, res) => { const [rows] = await pool.query('SELECT * FROM admins WHERE email=?', [req.body.email]); if (!rows[0] || !await bcrypt.compare(req.body.password || '', rows[0].password_hash)) return res.status(401).json({ message: 'Invalid email or password.' }); res.json({ token: sign(rows[0]), admin: { email: rows[0].email } }); });
app.get('/api/admin/appointments', requireAdmin, async (req, res) => { const [rows] = await pool.query('SELECT * FROM appointments ORDER BY appointment_date DESC, appointment_time DESC'); res.json(rows); });
app.patch('/api/admin/appointments/:id', requireAdmin, async (req, res) => { await pool.query('UPDATE appointments SET status=? WHERE id=?', [req.body.status, req.params.id]); res.json({ message: 'Appointment updated.' }); });
app.get('/api/admin/settings', requireAdmin, async (req, res) => { const s = await getSettings(); res.json({ ...s, working_days: typeof s.working_days === 'string' ? JSON.parse(s.working_days) : s.working_days }); });
app.put('/api/admin/settings', requireAdmin, async (req, res) => { const { maxOrdersPerDay, workingDays, notificationEmail, senderEmail, emailNotifications } = req.body; await pool.query('INSERT INTO settings (id,max_orders_per_day,working_days,notification_email,sender_email,email_notifications) VALUES (1,?,?,?,?,?) ON DUPLICATE KEY UPDATE max_orders_per_day=VALUES(max_orders_per_day),working_days=VALUES(working_days),notification_email=VALUES(notification_email),sender_email=VALUES(sender_email),email_notifications=VALUES(email_notifications)', [Number(maxOrdersPerDay), JSON.stringify(workingDays || []), notificationEmail || '', senderEmail || '', Boolean(emailNotifications)]); res.json({ message: 'Settings saved.' }); });
app.listen(Number(process.env.PORT || 4000), () => console.log(`API listening on ${process.env.PORT || 4000}`));
