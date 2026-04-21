import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import Modal from '../components/ConfirmModal';
import Spinner from '../components/Spinner';
import { format, parseISO } from 'date-fns';

export default function Appointments() {
  const { appointments, loading, fetchAppointments, cancelAppointment } = useApp();
  const toast = useToast();
  const [cancelId, setCancelId] = useState(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('slot');

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);
  useEffect(() => { const t = setInterval(() => fetchAppointments(), 30000); return () => clearInterval(t); }, [fetchAppointments]);

  const handleCancel = async () => {
    try { await cancelAppointment(cancelId); toast.success('Cancelled'); }
    catch (err) { toast.error(err.response?.data?.detail || 'Failed'); }
    setCancelId(null);
  };

  const fmtSlot = (s) => { try { return format(parseISO(s), 'EEE, MMM d · h:mm a'); } catch { return s; } };

  const filtered = appointments.filter(a => {
    const q = search.toLowerCase();
    return !q || (a.doctor?.name || '').toLowerCase().includes(q) || (a.patient?.name || '').toLowerCase().includes(q);
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'doctor') return (a.doctor?.name || '').localeCompare(b.doctor?.name || '');
    if (sortBy === 'patient') return (a.patient?.name || '').localeCompare(b.patient?.name || '');
    return new Date(a.slot) - new Date(b.slot);
  });

  if (loading.appointments) return <Spinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 py-5 animate-fade-up">
      <div className="mb-4">
        <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Appointments</h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{appointments.length} total · Auto-refreshes every 30s</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter by doctor or patient..."
          className="input-field !text-sm !py-1.5 flex-1" />
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input-field !text-sm !py-1.5 !w-auto">
          <option value="slot">Sort by Date</option>
          <option value="doctor">Sort by Doctor</option>
          <option value="patient">Sort by Patient</option>
        </select>
      </div>

      <div className="card-static overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--card-border)', background: 'var(--bg-tertiary)' }}>
              {['Doctor', 'Patient', 'Date & Time', 'Status', ''].map(h => (
                <th key={h} className="text-left px-4 py-2.5 text-[11px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map(a => (
              <tr key={a.id} className="table-row" style={{ borderBottom: '1px solid var(--card-border)' }}>
                <td className="px-4 py-2.5 font-medium" style={{ color: 'var(--text-primary)' }}>{a.doctor?.name || '—'}</td>
                <td className="px-4 py-2.5" style={{ color: 'var(--text-secondary)' }}>{a.patient?.name || '—'}</td>
                <td className="px-4 py-2.5" style={{ color: 'var(--text-secondary)' }}>{fmtSlot(a.slot)}</td>
                <td className="px-4 py-2.5">
                  <span className={`badge ${a.status === 'SCHEDULED' ? 'badge-teal' : a.status === 'COMPLETED' ? 'badge-green' : 'badge-gray'}`}>{a.status}</span>
                </td>
                <td className="px-4 py-2.5 text-right">
                  {a.status === 'SCHEDULED' && (
                    <button onClick={() => setCancelId(a.id)} className="text-xs font-medium" style={{ color: 'var(--danger)' }}>Cancel</button>
                  )}
                </td>
              </tr>
            ))}
            {sorted.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>No appointments</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal open={!!cancelId} onClose={() => setCancelId(null)} title="Cancel Appointment" confirmText="Cancel" onConfirm={handleCancel} danger>
        Are you sure you want to cancel this appointment?
      </Modal>
    </div>
  );
}
