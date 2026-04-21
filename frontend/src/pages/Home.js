import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import { format, parseISO } from 'date-fns';

function AnimatedNumber({ value, suffix = '' }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const num = parseInt(value);
    if (isNaN(num)) return;
    let current = 0;
    const step = Math.max(1, Math.ceil(num / 40));
    const timer = setInterval(() => {
      current += step;
      if (current >= num) { setDisplay(num); clearInterval(timer); }
      else setDisplay(current);
    }, 30);
    return () => clearInterval(timer);
  }, [value]);
  return <span ref={ref}>{display}{suffix}</span>;
}

export default function Home() {
  const { doctors, appointments, loading, fetchDoctors, fetchAppointments } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { fetchDoctors(); fetchAppointments(); }, [fetchDoctors, fetchAppointments]);

  if (loading.doctors || loading.appointments) return <Spinner />;

  const today = new Date().toISOString().split('T')[0];
  const todayCount = appointments.filter(a => a.slot?.startsWith(today)).length;
  const upcoming = appointments.filter(a => a.status === 'SCHEDULED');
  const recent = [...appointments].sort((a, b) => new Date(b.slot) - new Date(a.slot)).slice(0, 5);
  const topDocs = doctors.slice(0, 4);
  const fmtSlot = (s) => { try { return format(parseISO(s), 'MMM d · h:mm a'); } catch { return s; } };
  const fmtHour = (h) => `${h % 12 || 12}${h >= 12 ? 'PM' : 'AM'}`;
  const colors = ['#0d9488', '#7c3aed', '#059669', '#d97706', '#dc2626', '#0891b2'];

  return (
    <div className="animate-fade-up">
      {/* ── Hero Section (Healthi style) ───────────────── */}
      <section className="relative overflow-hidden" style={{ background: 'var(--hero-gradient)' }}>
        <div className="hero-glow" style={{ top: '-40%', right: '-5%' }} />
        <div className="hero-glow" style={{ bottom: '-30%', left: '-10%', width: '400px', height: '400px' }} />

        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Left: Welcome */}
            <div>
              <h1 className="text-3xl lg:text-4xl font-extrabold leading-tight mb-3" style={{ color: 'var(--text-primary)' }}>
                Your Most{' '}
                <span className="relative inline-block" style={{ color: 'var(--primary)' }}>
                  Flexible
                  <span className="absolute bottom-1 left-0 w-full h-2 rounded" style={{ background: 'rgba(13,148,136,0.15)', zIndex: -1 }} />
                </span>
                <br />Healthcare Platform
              </h1>
              <p className="text-base mb-5 max-w-md" style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
                Manage appointments, discover top doctors, and take control of your health — all from one platform.
              </p>
              <button onClick={() => navigate('/book')} className="btn-primary !py-3 !px-6 !text-base !font-semibold">
                Book Appointment
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
            </div>

            {/* Right: Floating stat cards */}
            <div className="flex gap-4 justify-center lg:justify-end">
              {[
                { icon: '👨‍⚕️', value: doctors.length, label: 'doctors', cls: 'stat-teal', anim: 'animate-float' },
                { icon: '⏳', value: upcoming.length, label: 'upcoming', cls: 'stat-amber', anim: 'animate-float-delay-1' },
                { icon: '📅', value: todayCount, label: "today's visits", cls: 'stat-green', anim: 'animate-float-delay-2' },
              ].map(s => (
                <div key={s.label} className={`card animate-glow ${s.anim} text-center p-5 w-36`}>
                  <div className={`stat-icon-box ${s.cls} mx-auto mb-3`}>{s.icon}</div>
                  <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    <AnimatedNumber value={s.value} suffix={s.suffix || (s.value > 50 ? '+' : '')} />
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Quick Stats Bar ────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 -mt-1">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4">
          {[
            { icon: '🩺', label: 'Total Doctors', value: doctors.length, cls: 'stat-teal' },
            { icon: '📅', label: "Today's Visits", value: todayCount, cls: 'stat-amber' },
            { icon: '⏳', label: 'Upcoming', value: upcoming.length, cls: 'stat-green' },
            { icon: '📊', label: 'Total Booked', value: appointments.length, cls: 'stat-red' },
          ].map(s => (
            <div key={s.label} className="card p-3 flex items-center gap-3">
              <div className={`stat-icon-box ${s.cls} flex-shrink-0`}>{s.icon}</div>
              <div>
                <p className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
                <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{s.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Two-column: Recent + Top Doctors ──────────── */}
      <div className="max-w-6xl mx-auto px-4 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

          {/* Recent Appointments */}
          <div className="lg:col-span-3 card-static overflow-hidden">
            <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid var(--card-border)' }}>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Recent Appointments</h3>
              <Link to="/appointments" className="text-xs font-medium" style={{ color: 'var(--primary)' }}>View all →</Link>
            </div>
            {recent.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>No appointments yet</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--card-border)' }}>
                    <th className="text-left px-4 py-2 text-[11px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>Doctor</th>
                    <th className="text-left px-4 py-2 text-[11px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>Date</th>
                    <th className="text-left px-4 py-2 text-[11px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map(a => (
                    <tr key={a.id} className="table-row" style={{ borderBottom: '1px solid var(--card-border)' }}>
                      <td className="px-4 py-2.5 font-medium" style={{ color: 'var(--text-primary)' }}>{a.doctor?.name || '—'}</td>
                      <td className="px-4 py-2.5" style={{ color: 'var(--text-secondary)' }}>{fmtSlot(a.slot)}</td>
                      <td className="px-4 py-2.5">
                        <span className={`badge ${a.status === 'SCHEDULED' ? 'badge-teal' : a.status === 'COMPLETED' ? 'badge-green' : 'badge-gray'}`}>{a.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Top Doctors */}
          <div className="lg:col-span-2 card-static overflow-hidden">
            <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid var(--card-border)' }}>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Top Doctors</h3>
              <Link to="/doctors" className="text-xs font-medium" style={{ color: 'var(--primary)' }}>View all →</Link>
            </div>
            <div className="p-3 space-y-1">
              {topDocs.map((d, i) => (
                <Link key={d.id} to="/book" className="flex items-center gap-3 p-2.5 rounded-lg transition-all hover:scale-[1.01]" style={{ ':hover': { background: 'var(--bg-tertiary)' } }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ background: colors[i % colors.length] }}>
                    {d.name.split(' ').pop()?.[0] || d.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{d.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{d.specialization} · {fmtHour(d.start_hour)}–{fmtHour(d.end_hour)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>


      </div>
    </div>
  );
}
