import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useDoctors from '../hooks/useDoctors';
import useAppointments from '../hooks/useAppointments';
import { formatSlot, formatDate, formatTime, getGreeting, getRoleBadgeColor } from '../utils/helpers';
import AppointmentsChart from '../components/AppointmentsChart';
import toast from 'react-hot-toast';

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { doctors, fetchDoctors, loading: loadingDoc } = useDoctors();
  const { appointments, fetchAppointments, cancelAppointment, updateAppointment, updateAppointmentStatus, loading: loadingAppt } = useAppointments();
  const [searchQuery, setSearchQuery] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(null);
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState('');
  const [rescheduleSubmitting, setRescheduleSubmitting] = useState(false);
  const [completeSubmitting, setCompleteSubmitting] = useState(null);

  useEffect(() => { fetchDoctors(); fetchAppointments(); }, [fetchDoctors, fetchAppointments]);

  // ── Reschedule Logic ──────────────────────────────────────────────────
  const getRescheduleSlots = () => {
    if (!rescheduleModalOpen || !rescheduleDate) return [];
    const doc = rescheduleModalOpen.doctor;
    const result = [];
    const now = new Date();
    for (let h = doc.start_hour; h <= doc.end_hour; h++) {
      const val = `${rescheduleDate}T${String(h).padStart(2, '0')}:00:00`;
      const dt = new Date(val);
      if (dt <= now) continue; // skip past time
      const isBooked = appointments.some(a => a.doctor_id === doc.id && a.id !== rescheduleModalOpen.id && a.slot.startsWith(val));
      if (!isBooked) {
        result.push({ value: val, label: formatTime(val) });
      }
    }
    return result;
  };

  const rescheduleSlots = getRescheduleSlots();
  const todayStr = new Date().toISOString().split('T')[0];
  const maxDate = (() => { const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().split('T')[0]; })();

  // ── Derived Stats ─────────────────────────────────────────────────────
  const todayAppts = appointments.filter((a) => a.slot?.startsWith(todayStr));
  const upcomingAppts = appointments.filter((a) => new Date(a.slot) >= new Date() && a.status === 'SCHEDULED').sort((a, b) => new Date(a.slot) - new Date(b.slot));
  const pastAppts = appointments.filter((a) => new Date(a.slot) < new Date() || a.status === 'COMPLETED' || a.status === 'CANCELLED').sort((a, b) => new Date(b.slot) - new Date(a.slot));

  const filteredDoctors = doctors.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.specialization.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCancel = async (id) => {
    try { await cancelAppointment(id); toast.success('Appointment cancelled'); }
    catch { toast.error('Failed to cancel'); }
  };

  const handleComplete = async (id) => {
    setCompleteSubmitting(id);
    try {
      await updateAppointmentStatus(id, { status: 'COMPLETED' });
      toast.success('Appointment marked as completed');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to complete appointment');
    } finally {
      setCompleteSubmitting(null);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleDate || !rescheduleSlot) { toast.error('Please select date and time'); return; }
    setRescheduleSubmitting(true);
    try {
      await updateAppointment(rescheduleModalOpen.id, { slot: rescheduleSlot });
      toast.success('Appointment rescheduled successfully!');
      setRescheduleModalOpen(null);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to reschedule');
    } finally {
      setRescheduleSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{getGreeting()}</p>
          <div className="flex items-center gap-3 mt-1">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{user?.name}</h1>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getRoleBadgeColor('USER')}`}>PATIENT</span>
          </div>
        </div>
        <button onClick={() => navigate('/book')} disabled={doctors.length === 0} className="btn-primary !py-2.5 disabled:opacity-50">
          ⚡ Quick Book
        </button>
      </div>

      {/* ── Stats Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Available Doctors', value: doctors.length, icon: '🩺', color: 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400' },
          { label: 'Today\'s Appointments', value: todayAppts.length, icon: '📅', color: 'bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400' },
          { label: 'Upcoming', value: upcomingAppts.length, icon: '⏰', color: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400' },
          { label: 'Completed', value: pastAppts.length, icon: '✅', color: 'bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400' },
        ].map((s) => (
          <div key={s.label} className="card p-5 group hover:scale-[1.02] transition-transform">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 ${s.color}`}>
              {s.icon}
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{s.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* ── Chart: Visits per Doctor ────────────────────────────────── */}
        <AppointmentsChart
          title="My Visits per Doctor"
          subtitle="Your appointment history by provider"
          appointments={appointments}
          doctors={doctors}
          className="lg:col-span-2"
          height={220}
          emptyMessage="Book an appointment to see your stats"
        />

        {/* ── Next Appointment Quick Card ─────────────────────────────── */}
        <div className="card p-6 flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Next Appointment</h3>
          <p className="text-sm text-gray-400 mb-4">Your upcoming visit</p>
          {upcomingAppts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <span className="text-4xl mb-3">🗓️</span>
              <p className="text-gray-400 text-sm mb-4">No upcoming appointments</p>
              <button onClick={() => navigate('/book')} disabled={doctors.length === 0} className="btn-primary text-sm !py-2 disabled:opacity-50">
                Book Now
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              <div className="bg-green-50 dark:bg-green-500/10 rounded-xl p-5 border border-green-100 dark:border-green-500/20 flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-green-200 dark:bg-green-500/20 rounded-full flex items-center justify-center font-bold text-green-800 dark:text-green-300 text-lg">
                    {upcomingAppts[0].doctor?.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white">{upcomingAppts[0].doctor?.name || `Doctor #${upcomingAppts[0].doctor_id}`}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{upcomingAppts[0].doctor?.specialization}</p>
                  </div>
                </div>
                <div className="bg-white/80 dark:bg-gray-800/50 rounded-lg px-4 py-3">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Date & Time</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{formatSlot(upcomingAppts[0].slot)}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── My Appointments ────────────────────────────────────────────── */}
      <div className="card p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">My Appointments</h2>
        {loadingAppt ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : upcomingAppts.length === 0 && pastAppts.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-4xl mb-4 block">🗓️</span>
            <p className="text-gray-500 font-medium">No appointments yet</p>
            <p className="text-sm text-gray-400 mt-1">Browse doctors below to book your first appointment!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingAppts.map((a) => {
              const isWithin1Hour = new Date(a.slot) - new Date() <= 3600000;
              const canComplete = new Date() >= new Date(a.slot);
              
              return (
              <div key={a.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-green-50/70 dark:bg-green-500/5 rounded-xl border border-green-100/50 dark:border-green-500/10 hover:border-green-200 dark:hover:border-green-500/30 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-green-200 dark:bg-green-500/20 rounded-full flex items-center justify-center font-bold text-green-800 dark:text-green-400 text-sm flex-shrink-0">
                    {a.doctor?.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{a.doctor?.name || `Doctor #${a.doctor_id}`}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{a.doctor?.specialization} &middot; {formatSlot(a.slot)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-green-200 dark:bg-green-500/20 text-green-800 dark:text-green-400 text-xs font-bold px-3 py-1 rounded-full border border-green-300/50 dark:border-green-500/30 mr-2">Upcoming</span>
                  
                  {canComplete && (
                    <button disabled={completeSubmitting === a.id} onClick={() => handleComplete(a.id)} className="btn-primary !py-1.5 !px-3 !text-xs disabled:opacity-50">
                      {completeSubmitting === a.id ? '...' : 'Mark Completed'}
                    </button>
                  )}

                  <div className="relative group/btn z-10">
                    <button 
                      onClick={() => {
                        if (isWithin1Hour) return;
                        setRescheduleDate(a.slot.split('T')[0]);
                        setRescheduleSlot(a.slot.split('.')[0]); // remove trailing Z/ms
                        setRescheduleModalOpen(a);
                      }} 
                      disabled={isWithin1Hour}
                      className="px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Reschedule
                    </button>
                    {isWithin1Hour && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/btn:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                        Cannot reschedule within 1 hr
                      </div>
                    )}
                  </div>

                  <button onClick={() => setCancelModalOpen(a.id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-xs font-medium hover:bg-red-50 dark:hover:bg-red-500/10 px-3 py-1.5 rounded-lg transition-colors">
                    Cancel
                  </button>
                </div>
              </div>
            )})}
            {pastAppts.slice(0, 5).map((a) => (
              <div key={a.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700/50 rounded-xl opacity-75">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center font-bold text-gray-500 dark:text-gray-400 text-sm">{a.doctor?.name?.charAt(0) || '?'}</div>
                  <div>
                    <p className="font-semibold text-gray-700 dark:text-gray-300">{a.doctor?.name || `Doctor #${a.doctor_id}`}</p>
                    <p className="text-sm text-gray-400">{formatSlot(a.slot)}</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${a.status === 'CANCELLED' ? 'bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/30' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 border-gray-300 dark:border-gray-600'}`}>{a.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Browse Doctors ─────────────────────────────────────────────── */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Browse Doctors</h2>
          <div className="relative w-full sm:w-72">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
            </svg>
            <input type="text" placeholder="Search by name or specialty..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="input-field !pl-10 !py-2 text-sm" />
          </div>
        </div>

        {loadingDoc ? (
          <div className="text-center py-12 text-gray-400">Loading doctors...</div>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center py-12 text-gray-400">No doctors found.</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDoctors.map((doc) => (
              <div key={doc.id} className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-5 hover:bg-yellow-50 dark:hover:bg-gray-800/80 border border-transparent dark:border-gray-700/50 transition-all group">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-500/20 rounded-full flex items-center justify-center font-bold text-blue-700 dark:text-blue-400 group-hover:scale-110 transition-transform">
                    {doc.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white truncate">{doc.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{doc.specialization}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {doc.start_hour % 12 || 12}:00 {doc.start_hour >= 12 ? 'PM' : 'AM'} – {doc.end_hour % 12 || 12}:00 {doc.end_hour >= 12 ? 'PM' : 'AM'}
                    </p>
                  </div>
                </div>
                <button onClick={() => navigate(`/book?doctor=${doc.id}`)} className="btn-primary w-full text-sm !py-2">
                  Book Appointment
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancellation Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">⚠️</div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Cancel Appointment?</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Are you sure you want to cancel this appointment? This action cannot be undone.</p>
              <div className="flex justify-center gap-3">
                <button onClick={() => setCancelModalOpen(null)} className="px-5 py-2 font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors">Keep it</button>
                <button onClick={() => { handleCancel(cancelModalOpen); setCancelModalOpen(null); }} className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-all shadow-sm hover:shadow active:scale-95">Yes, Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            
            <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/80">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="text-2xl">⏳</span> Reschedule Appointment
              </h3>
              <button onClick={() => setRescheduleModalOpen(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 p-1.5 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleRescheduleSubmit} className="p-6">
              <div className="mb-6 flex gap-4 items-center bg-blue-50 dark:bg-blue-500/10 p-4 rounded-2xl border border-blue-100 dark:border-blue-500/20">
                <div className="w-12 h-12 bg-blue-200 dark:bg-blue-500/20 rounded-full flex items-center justify-center font-bold text-blue-800 dark:text-blue-400">{rescheduleModalOpen.doctor.name.charAt(0)}</div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{rescheduleModalOpen.doctor.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">Current: <span className="font-medium text-gray-800 dark:text-gray-300">{formatSlot(rescheduleModalOpen.slot)}</span></p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Date</label>
                  <input
                    type="date"
                    min={todayStr}
                    max={maxDate}
                    value={rescheduleDate}
                    onChange={(e) => { setRescheduleDate(e.target.value); setRescheduleSlot(''); }}
                    className="input-field !py-2.5 w-full sm:w-1/2"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Available Times</label>
                    <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">{rescheduleSlots.length} slots</span>
                  </div>
                  
                  {rescheduleSlots.length === 0 ? (
                    <div className="p-4 bg-gray-50 dark:bg-gray-800/50 text-center rounded-xl border border-dashed border-gray-300 dark:border-gray-600">
                      <p className="text-sm text-gray-500 dark:text-gray-400">No time slots available. Try another date.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                      {rescheduleSlots.map((slot) => (
                        <button
                          key={slot.value}
                          type="button"
                          onClick={() => setRescheduleSlot(slot.value)}
                          className={`px-2 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                            rescheduleSlot === slot.value
                              ? 'bg-yellow-400 border-yellow-400 text-gray-900 shadow-sm scale-[1.02] ring-2 ring-yellow-400/50'
                              : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-yellow-400 dark:hover:border-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-500/10'
                          }`}
                        >
                          {slot.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-3">
                <button type="button" onClick={() => setRescheduleModalOpen(null)} className="px-5 py-2.5 font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={rescheduleSubmitting || !rescheduleSlot || rescheduleSlots.length === 0} className="btn-primary !py-2.5 !px-6 disabled:opacity-50">
                  {rescheduleSubmitting ? 'Updating...' : 'Confirm New Time'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
