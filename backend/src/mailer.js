import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();
export async function notifyBooking(a, s) {
  if (!s.email_notifications || !s.notification_email || !process.env.SMTP_HOST) return false;
  const transporter = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: Number(process.env.SMTP_PORT) === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } });
  await transporter.sendMail({ from: s.sender_email || process.env.SMTP_FROM, to: s.notification_email, subject: `New tanker cleaning booking · ${a.appointment_date}`, text: `New appointment from ${a.customer_name}\nPhone: ${a.phone}\nDate: ${a.appointment_date} ${a.appointment_time}\nTank type: ${a.tank_type}\nOverhead: ${a.overhead_tanks}\nUnderground: ${a.underground_tanks}\nAddress: ${a.address}` });
  return true;
}
