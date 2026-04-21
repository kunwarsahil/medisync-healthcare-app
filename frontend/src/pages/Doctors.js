import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Modal from '../components/ConfirmModal';
import Spinner from '../components/Spinner';
import { useNavigate } from 'react-router-dom';

export default function Doctors() {
  const { doctors, loading, fetchDoctors, addDoctor, removeDoctor } = useApp();
  const { isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', specialization: '', start_hour: 9, end_hour: 17 });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 3) e.name = 'Name must be at least 3 characters';
    if (!form.specialization.trim()) e.specialization = 'Specialization is required';
    const sh = Number(form.start_hour), eh = Number(form.end_hour);
    if (isNaN(sh) || sh < 0 || sh > 23) e.start_hour = 'Must be 0–23';
    if (isNaN(eh) || eh < 0 || eh > 23) e.end_hour = 'Must be 0–23';
    if (!e.start_hour && !e.end_hour && eh <= sh) e.end_hour = 'Must be after start hour';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await addDoctor({ ...form, start_hour: Number(form.start_hour), end_hour: Number(form.end_hour) });
      toast.success('Doctor added successfully');
      setForm({ name: '', specialization: '', start_hour: 9, end_hour: 17 });
      setShowForm(false); setErrors({});
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed to add doctor'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    try { await removeDoctor(deleteId); toast.success('Doctor removed'); }
    catch (err) { toast.error(err.response?.data?.detail || 'Failed'); }
    setDeleteId(null);
  };

  const filtered = doctors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) || d.specialization.toLowerCase().includes(search.toLowerCase())
  );

  if (loading.doctors) return <Spinner />;

  const fmtHour = (h) => `${h % 12 || 12}:00 ${h >= 12 ? 'PM' : 'AM'}`;
  const colors = ['#0d9488', '#7c3aed', '#059669', '#d97706', '#dc2626', '#0891b2'];

  return (
    <div className="max-w-6xl mx-auto px-4 py-5 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Doctors</h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{doctors.length} registered physicians</p>
        </div>
        <div className="flex gap-2">
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
            className="input-field !w-44 !text-sm !py-1.5" />
          {isAdmin && <button onClick={() => setShowForm(!showForm)} className="btn-primary !py-1.5 text-sm">+ Add</button>}
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card-static p-5 mb-4">
          <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--text-primary)' }}>Add New Doctor</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { key: 'name', label: 'Name', ph: 'Dr. Jane Smith' },
              { key: 'specialization', label: 'Specialization', ph: 'Cardiology' },
              { key: 'start_hour', label: 'Start Hour', type: 'number' },
              { key: 'end_hour', label: 'End Hour', type: 'number' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>{f.label}</label>
                <input type={f.type || 'text'} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.ph} min={f.type === 'number' ? 0 : undefined} max={f.type === 'number' ? 23 : undefined}
                  className={`input-field !text-sm !py-1.5 ${errors[f.key] ? 'error' : ''}`} />
                {errors[f.key] && <p className="text-xs mt-0.5" style={{ color: 'var(--danger)' }}>{errors[f.key]}</p>}
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button type="submit" disabled={submitting} className="btn-primary !py-1.5 text-sm">{submitting ? 'Adding...' : 'Add Doctor'}</button>
            <button type="button" onClick={() => { setShowForm(false); setErrors({}); }} className="btn-ghost text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((doc, i) => (
          <div key={doc.id} className="card p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                  style={{ background: colors[i % colors.length] }}>
                  {doc.name.split(' ').pop()?.[0] || doc.name[0]}
                </div>
                <div>
                  <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{doc.name}</h3>
                  <span className="badge badge-teal text-[10px] mt-0.5">{doc.specialization}</span>
                </div>
              </div>
              {isAdmin && <button onClick={() => setDeleteId(doc.id)} className="text-xs font-medium" style={{ color: 'var(--danger)' }}>Delete</button>}
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>🕐 {fmtHour(doc.start_hour)} – {fmtHour(doc.end_hour)}</p>
              <button onClick={() => navigate('/book')} className="text-xs font-medium px-3 py-1 rounded-md transition-all hover:scale-105"
                style={{ background: 'var(--primary-light)', color: 'var(--primary-text)' }}>
                📅 Book
              </button>
            </div>
          </div>
        ))}
      </div>
      {filtered.length === 0 && <p className="text-center py-6 text-sm" style={{ color: 'var(--text-muted)' }}>No doctors found</p>}

      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Doctor" confirmText="Delete" onConfirm={handleDelete} danger>
        Are you sure you want to remove this doctor?
      </Modal>
    </div>
  );
}
