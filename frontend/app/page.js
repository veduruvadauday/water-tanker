'use client';

import { useEffect, useMemo, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
const initial = { customerName: '', phone: '', appointmentDate: '', appointmentTime: '09:00', overheadTanks: 1, undergroundTanks: 0, tankType: 'overhead', address: '', latitude: '', longitude: '' };
const isoDate = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const timeLabel = t => { const [h, m] = t.split(':'); const hour = Number(h); return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`; };

export default function Home() {
  const [form, setForm] = useState(initial);
  const [availability, setAvailability] = useState({ settings: { max_orders_per_day: 8, working_days: [1, 2, 3, 4, 5, 6] }, booked: [] });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => { fetch(`${API}/availability`).then(r => r.json()).then(setAvailability).catch(() => {}); }, []);
  const booked = useMemo(() => Object.fromEntries(availability.booked.map(x => [x.appointment_date, x.count])), [availability]);
  const working = availability.settings.working_days || [1, 2, 3, 4, 5, 6];
  const unavailable = date => !working.includes(date.getDay()) || (booked[isoDate(date)] || 0) >= availability.settings.max_orders_per_day;
  const set = (key, value) => setForm({ ...form, [key]: value });
  function locate() { if (!navigator.geolocation) return setError('Location is not supported on this device.'); navigator.geolocation.getCurrentPosition(p => setForm({ ...form, latitude: p.coords.latitude.toFixed(7), longitude: p.coords.longitude.toFixed(7) }), () => setError('Please allow location access, or enter your address manually.')); }
  async function submit(e) { e.preventDefault(); setError(''); setMessage(''); if (!form.appointmentDate || unavailable(new Date(`${form.appointmentDate}T12:00:00`))) { setError('That date is no longer available. Please choose another date.'); return; } if (!form.latitude || !form.longitude) { setError('Please capture your current location before booking.'); return; } setLoading(true); try { const r = await fetch(`${API}/appointments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }); const data = await r.json(); if (!r.ok) throw Error(data.message); setMessage(data.message); setForm(initial); } catch (e) { setError(e.message || 'Unable to submit booking.'); } finally { setLoading(false); } }
  return <main>
    <nav className="nav"><a className="brand" href="/"><span className="brand-mark">✦</span> clearflow<span className="brand-sub">TANKER CARE</span></a><a className="admin-link" href="/admin">Admin sign in ↗</a></nav>
    <section className="hero"><div className="hero-copy"><p className="eyebrow">Water tank cleaning, made easy</p><h1>Fresh water starts<br/><em>with a clean tank.</em></h1><p className="hero-text">Professional overhead and underground tank cleaning, carefully scheduled around your day.</p><a className="hero-cta" href="#booking">Book a cleaning <span>↓</span></a></div><div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="water-card"><span>● on time</span><strong>Clean water,<br/>clear mind.</strong><small>Trusted by homes & businesses</small></div></div></section>
    <section className="trust"><div><strong>01</strong><span>Safe, thorough cleaning</span></div><div><strong>02</strong><span>Easy online scheduling</span></div><div><strong>03</strong><span>Local care, every time</span></div></section>
    <section id="booking" className="booking-wrap"><div className="booking-intro"><p className="eyebrow">Your appointment</p><h2>Let’s get your<br/><em>water system fresh.</em></h2><p>Tell us a little about your tanks and we’ll take care of the rest.</p><div className="mini-note"><span>⌁</span><div><b>Need help?</b><br/>Our team arrives with everything needed.</div></div></div>
      <form className="booking-card" onSubmit={submit}>
        <div className="form-heading"><div><span className="step">STEP 01</span><h3>Contact details</h3></div><span className="required">* Required</span></div>
        <div className="grid two"><label>Full name *<input required value={form.customerName} onChange={e => set('customerName', e.target.value)} placeholder="Your name"/></label><label>Phone number *<input required type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210"/></label></div>
        <div className="form-heading second"><div><span className="step">STEP 02</span><h3>Choose a time</h3></div></div>
        <div className="grid two"><label>Preferred date *<DatePicker required selected={form.appointmentDate ? new Date(`${form.appointmentDate}T12:00:00`) : null} onChange={date => set('appointmentDate', date ? isoDate(date) : '')} minDate={new Date()} filterDate={date => !unavailable(date)} placeholderText="Choose an available date" dateFormat="EEE, d MMM yyyy" /></label><label>Preferred time *<select value={form.appointmentTime} onChange={e => set('appointmentTime', e.target.value)}>{['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'].map(t => <option key={t} value={t}>{timeLabel(t)}</option>)}</select></label></div>
        <div className="capacity">Unavailable working days and full-capacity days are disabled. We accept up to <b>{availability.settings.max_orders_per_day} bookings</b> per day.</div>
        <div className="form-heading second"><div><span className="step">STEP 03</span><h3>Tell us about your tanks</h3></div></div>
        <label>Tank type *<div className="pills">{[['overhead', 'Overhead tank'], ['underground', 'Underground tank'], ['both', 'Both tanks']].map(([v, l]) => <button type="button" className={form.tankType === v ? 'active' : ''} onClick={() => set('tankType', v)} key={v}>{l}</button>)}</div></label>
        <div className="grid two tank-counts"><label>Overhead tanks<input min="0" type="number" value={form.overheadTanks} onChange={e => set('overheadTanks', e.target.value)}/></label><label>Underground tanks<input min="0" type="number" value={form.undergroundTanks} onChange={e => set('undergroundTanks', e.target.value)}/></label></div>
        <div className="form-heading second"><div><span className="step">STEP 04</span><h3>Where should we come?</h3></div></div>
        <label>Full address *<textarea required value={form.address} onChange={e => set('address', e.target.value)} placeholder="House / building, street, area, city" rows="3"/></label>
        <button type="button" className={`location${!form.latitude ? ' location-required' : ''}`} onClick={locate}>⌖ {form.latitude ? 'Location captured — tap to refresh' : 'Use my current location *'} <span>↗</span></button>{form.latitude && <small className="location-coords">GPS coordinates captured for the cleaning team.</small>}
        {(message || error) && <div className={message ? 'success' : 'alert'}>{message || error}</div>}<button className="submit" disabled={loading}>{loading ? 'Booking…' : 'Confirm appointment'} <span>→</span></button><p className="fineprint">By booking, you agree to be contacted about this appointment.</p>
      </form>
    </section><footer><span>© 2026 clearflow tanker care</span><span>Clean tanks. Better living.</span></footer>
    {message && <div className="confirmation-backdrop" role="dialog" aria-modal="true"><div className="confirmation-card"><span className="confirmation-icon">✓</span><p className="eyebrow">Booking confirmed</p><h2>You’re all set.</h2><p>{message} Our team will be in touch with the appointment details.</p><button className="submit" onClick={() => setMessage('')}>Done <span>→</span></button></div></div>}
  </main>;
}
