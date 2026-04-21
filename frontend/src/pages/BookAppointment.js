import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import Spinner from '../components/Spinner';
import doctorService from '../services/doctorService';

export default function BookAppointment() {
  const { doctors, fetchDoctors, bookAppointment } = useApp();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ doctor_id: '', date: '', hour: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const selectedDoctor = doctors.find(d => d.id === Number(form.doctor_id));

  useEffect(() => {
    if (!form.doctor_id) { setBookedSlots([]); return; }
    doctorService.getBookedSlots(form.doctor_id).then(r => setBookedSlots(r.data || [])).catch(() => setBookedSlots([]));
  }, [form.doctor_id]);

  const getSlots = () => {
    if (!selectedDoctor || !form.date) return [];
    const slots = [];
    for (let h = selectedDoctor.start_hour; h < selectedDoctor.end_hour; h++) {
      const iso = `${form.date}T${String(h).padStart(2, '0')}:00:00`;
      const isBooked = bookedSlots.some(s => s.startsWith(iso.substring(0, 16)));
      const isPast = new Date(iso) < new Date();
      slots.push({ hour: h, iso, isBooked, isPast, label: `${h % 12 || 12}:00 ${h >= 12 ? 'PM' : 'AM'}` });
    }
    return slots;
  };

  const validate = () => {
    const e = {};
    if (!form.doctor_id) e.doctor_id = 'Select a doctor';
    if (!form.date) e.date = 'Select a date';
    if (!form.hour && form.hour !== 0) e.hour = 'Pick a time slot';
    if (form.date && new Date(form.date) < new Date(new Date().toISOString().split('T')[0])) e.date = 'Cannot select past date';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      await bookAppointment({ doctor_id: Number(form.doctor_id), slot: `${form.date}T${String(form.hour).padStart(2, '0')}:00:00` });
      toast.success('Appointment booked!');
      navigate('/appointments');
    } catch (err) {
      const msg = err.response?.data?.detail || 'Booking failed';
      setServerError(typeof msg === 'string' ? msg : JSON.stringify(msg));
      toast.error(typeof msg === 'string' ? msg : 'Booking failed');
    } finally { setSubmitting(false); }
  };

  const today = new Date().toISOString().split('T')[0];
  const slots = getSlots();

  return (
    <div className="max-w-2xl mx-auto px-4 py-5 animate-fade-up">
      <div className="mb-4">
        <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Book Appointment</h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Select a doctor, pick a date, and choose a time slot</p>
      </div>

      <form onSubmit={handleSubmit} className="card-static p-5 space-y-4">
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Select Doctor</label>
          <select value={form.doctor_id} onChange={e => setForm({ ...form, doctor_id: e.target.value, hour: '' })}
            className={`input-field !text-sm ${errors.doctor_id ? 'error' : ''}`}>
            <option value="">— Choose a doctor —</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name} ({d.specialization})</option>)}
          </select>
          {errors.doctor_id && <p className="text-xs mt-0.5" style={{ color: 'var(--danger)' }}>{errors.doctor_id}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Date</label>
          <input type="date" value={form.date} min={today} onChange={e => setForm({ ...form, date: e.target.value, hour: '' })}
            className={`input-field !text-sm ${errors.date ? 'error' : ''}`} />
          {errors.date && <p className="text-xs mt-0.5" style={{ color: 'var(--danger)' }}>{errors.date}</p>}
        </div>

        {selectedDoctor && form.date && (
          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Time Slot</label>
            <div className="grid grid-cols-4 gap-2">
              {slots.map(s => (
                <button key={s.hour} type="button" disabled={s.isBooked || s.isPast}
                  onClick={() => setForm({ ...form, hour: s.hour })}
                  className="py-2 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: s.isBooked || s.isPast ? 'var(--bg-tertiary)' : Number(form.hour) === s.hour ? 'var(--primary)' : 'var(--card-bg)',
                    color: s.isBooked || s.isPast ? 'var(--text-muted)' : Number(form.hour) === s.hour ? 'white' : 'var(--text-primary)',
                    border: `1px solid ${Number(form.hour) === s.hour ? 'var(--primary)' : 'var(--card-border)'}`,
                    opacity: s.isBooked || s.isPast ? 0.5 : 1,
                    cursor: s.isBooked || s.isPast ? 'not-allowed' : 'pointer',
                    textDecoration: s.isBooked ? 'line-through' : 'none',
                    boxShadow: Number(form.hour) === s.hour ? '0 4px 12px rgba(13,148,136,0.3)' : 'none',
                  }}>
                  {s.label}
                </button>
              ))}
            </div>
            {errors.hour && <p className="text-xs mt-1" style={{ color: 'var(--danger)' }}>{errors.hour}</p>}
          </div>
        )}

        {serverError && (
          <div className="px-3 py-2 rounded-lg text-sm" style={{ background: 'var(--danger-light)', color: 'var(--danger)', border: '1px solid var(--danger)' }}>{serverError}</div>
        )}

        <button type="submit" disabled={submitting} className="btn-primary w-full justify-center !py-2.5">
          {submitting ? '⏳ Booking...' : 'Book Appointment →'}
        </button>
      </form>
    </div>
  );
}
