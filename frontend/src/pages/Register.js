import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Min 2 characters';
    if (!form.email.includes('@')) e.email = 'Invalid email';
    if (form.password.length < 6) e.password = 'Min 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      await register(form);
      toast.success('Account created! Please sign in.');
      navigate('/login');
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === 'string' ? detail : 'Registration failed');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--hero-gradient)' }}>
      <div className="w-full max-w-sm animate-fade-up">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-extrabold" style={{ color: 'var(--primary)' }}>
            Medi<span style={{ color: 'var(--accent)' }}>Sync</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Create your account</p>
        </div>
        <form onSubmit={handleSubmit} className="card-static p-6 space-y-4">
          {error && <div className="px-3 py-2 rounded-lg text-sm" style={{ background: 'var(--danger-light)', color: 'var(--danger)' }}>{error}</div>}
          {[
            { key: 'name', label: 'Full Name', type: 'text' },
            { key: 'email', label: 'Email', type: 'email' },
            { key: 'password', label: 'Password', type: 'password' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>{f.label}</label>
              <input type={f.type} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required
                className={`input-field ${errors[f.key] ? 'error' : ''}`} />
              {errors[f.key] && <p className="text-xs mt-0.5" style={{ color: 'var(--danger)' }}>{errors[f.key]}</p>}
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>I am a</label>
            <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="input-field">
              <option value="USER">Patient</option>
              <option value="DOCTOR">Doctor</option>
            </select>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full justify-center !py-2.5">
            {submitting ? 'Creating...' : 'Create Account →'}
          </button>
        </form>
        <p className="text-center text-sm mt-4" style={{ color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" className="font-medium" style={{ color: 'var(--primary)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
