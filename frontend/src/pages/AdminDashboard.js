import React, { useEffect, useState } from 'react';
import useAuth from '../hooks/useAuth';
import useDoctors from '../hooks/useDoctors';
import useAppointments from '../hooks/useAppointments';
import { formatSlot, formatDate, formatTime, getGreeting, getRoleBadgeColor } from '../utils/helpers';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import AppointmentsChart from '../components/AppointmentsChart';
import toast from 'react-hot-toast';

const CHART_COLORS = ['#FCD34D', '#34D399', '#60A5FA', '#F472B6', '#A78BFA', '#FB923C', '#2DD4BF', '#818CF8'];

const PREDEFINED_SPECIALIZATIONS = [
  'General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist', 
  'Pediatrician', 'Dentist', 'Psychiatrist', 'Other'
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const { doctors, fetchDoctors, addDoctor, removeDoctor, loading: loadingDoc } = useDoctors();
  const { appointments, fetchAppointments, cancelAppointment, updateAppointment, updateAppointmentStatus, loading: loadingAppt } = useAppointments();
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [form, setForm] = useState({ name: '', specialization: 'General Physician', customSpecialization: '', start_hour: 9, end_hour: 17 });
  const [errors, setErrors] = useState({});
  const [addingDoc, setAddingDoc] = useState(false);
  const [activeTab, setActiveTab] = useState('doctors');
  const [cancelModalOpen, setCancelModalOpen] = useState(null);
  const [removeDocModalOpen, setRemoveDocModalOpen] = useState(null);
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
  const maxDate = (() => { const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().split('T')[0]; })();

  // ── Derived Stats ─────────────────────────────────────────────────────
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppts = appointments.filter((a) => a.slot?.startsWith(todayStr));
  const upcomingAppts = appointments.filter((a) => new Date(a.slot) >= new Date());
  const uniquePatients = new Set(appointments.map((a) => a.patient_id)).size;

  // ── Chart Data: specialization distribution ───────────────────────────
  const specMap = {};
  doctors.forEach((d) => { specMap[d.specialization] = (specMap[d.specialization] || 0) + 1; });
  const specData = Object.entries(specMap).map(([name, value]) => ({ name, value }));

  // ── Handlers ──────────────────────────────────────────────────────────
  const handleAddDoctor = async (e) => {
    e.preventDefault();
    const eObj = {};
    if (form.name.trim().length < 3) eObj.name = 'Min 3 chars';
    if (form.specialization === 'Other' && !form.customSpecialization.trim()) eObj.specialization = 'Required';
    const sh = Number(form.start_hour); const eh = Number(form.end_hour);
    if (isNaN(sh) || sh < 0 || sh > 23) eObj.start_hour = '0-23';
    if (isNaN(eh) || eh < 0 || eh > 23) eObj.end_hour = '0-23';
    if (eh <= sh) eObj.end_hour = 'Must be > start';
    if (Object.keys(eObj).length > 0) { setErrors(eObj); return; }

    setAddingDoc(true);
    setErrors({});
    try {
      await addDoctor({ 
        name: form.name.trim(), 
        specialization: form.specialization === 'Other' ? form.customSpecialization.trim() : form.specialization,
        start_hour: sh, 
        end_hour: eh 
      });
      toast.success('Doctor added!');
      setForm({ name: '', specialization: 'General Physician', customSpecialization: '', start_hour: 9, end_hour: 17 });
      setShowAddDoctor(false);
    } catch (err) {
      const d = err.response?.data?.detail;
      toast.error(Array.isArray(d) ? d[0]?.msg : d || 'Failed to add doctor');
    } finally {
      setAddingDoc(false);
    }
  };

  const handleRemoveDoctor = async (id) => {
    try { await removeDoctor(id); await fetchAppointments(); toast.success('Doctor removed'); }
    catch { toast.error('Failed to remove doctor'); }
  };

  const handleCancelAppt = async (id) => {
    try { await cancelAppointment(id); toast.success('Cancelled'); }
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
      <div className="mb-8">
        <p className="text-sm text-gray-500 dark:text-gray-400">{getGreeting()}</p>
        <div className="flex items-center gap-3 mt-1">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{user?.name}</h1>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getRoleBadgeColor('ADMIN')}`}>ADMIN</span>
        </div>
      </div>

      {/* ── Stats Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Doctors', value: doctors.length, icon: '🩺', color: 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400' },
          { label: 'Today\'s Appointments', value: todayAppts.length, icon: '📅', color: 'bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400' },
          { label: 'Upcoming', value: upcomingAppts.length, icon: '⏰', color: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400' },
          { label: 'Active Patients', value: uniquePatients, icon: '👥', color: 'bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400' },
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

      {/* ── Charts Row ─────────────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Bar Chart: Appointments per Doctor */}
        <AppointmentsChart
          appointments={appointments}
          doctors={doctors}
          className="lg:col-span-2"
          subtitle="Distribution across all providers"
          height={240}
        />

        {/* Pie Chart: Specialization Distribution */}
        <div className="card p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Specializations</h3>
          <p className="text-sm text-gray-400 mb-4">Doctor distribution</p>
          {specData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-gray-300 text-sm">No data yet</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={specData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                    {specData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-2">
                {specData.map((s, i) => (
                  <span key={s.name} className="flex items-center gap-1.5 text-xs text-gray-500">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                    {s.name}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Tab Switcher ───────────────────────────────────────────────── */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-900 p-1 rounded-xl w-fit mb-6">
        {['doctors', 'appointments'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
              activeTab === tab ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {tab} ({tab === 'doctors' ? doctors.length : appointments.length})
          </button>
        ))}
      </div>

      {/* ── Doctors Tab ────────────────────────────────────────────────── */}
      {activeTab === 'doctors' && (
        <div className="card p-6 animate-fade-in">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Manage Doctors</h2>
            <button onClick={() => setShowAddDoctor(!showAddDoctor)} className="btn-primary text-sm !py-2">
              {showAddDoctor ? 'Cancel' : '+ Add Doctor'}
            </button>
          </div>

          {showAddDoctor && (
            <form onSubmit={handleAddDoctor} className="mb-6 p-5 bg-yellow-50 dark:bg-yellow-500/10 rounded-xl animate-fade-in border border-yellow-100 dark:border-yellow-500/20">
              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${form.specialization === 'Other' ? 'lg:grid-cols-6' : 'lg:grid-cols-5'} items-start`}>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Doctor Name</label>
                  <input placeholder="Enter doctor name" value={form.name} onChange={(e) => { setForm({...form, name: e.target.value}); setErrors({...errors, name: null}) }} className={`input-field !py-2.5 text-sm ${errors.name ? '!border-red-400' : ''}`} />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Specialization</label>
                  <select value={form.specialization} onChange={(e) => { setForm({...form, specialization: e.target.value}); setErrors({...errors, specialization: null}) }} className="input-field !py-2.5 text-sm">
                    {PREDEFINED_SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                {form.specialization === 'Other' && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Custom Specialty</label>
                    <input placeholder="E.g. Surgeon" value={form.customSpecialization} onChange={(e) => { setForm({...form, customSpecialization: e.target.value}); setErrors({...errors, specialization: null}) }} className={`input-field !py-2.5 text-sm ${errors.specialization ? '!border-red-400' : ''}`} />
                    {errors.specialization && <p className="text-red-500 text-xs mt-1">{errors.specialization}</p>}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Start Hour</label>
                  <select value={form.start_hour} onChange={(e) => { setForm({...form, start_hour: e.target.value}); setErrors({...errors, start_hour: null, end_hour: null}) }} className="input-field !py-2.5 text-sm">
                    {Array.from({length: 24}, (_, i) => {
                      const ampm = i >= 12 ? 'PM' : 'AM';
                      const hour12 = i % 12 || 12;
                      return <option key={i} value={i}>{hour12}:00 {ampm}</option>;
                    })}
                  </select>
                  {errors.start_hour && <p className="text-red-500 text-xs mt-1">{errors.start_hour}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">End Hour</label>
                  <select value={form.end_hour} onChange={(e) => { setForm({...form, end_hour: e.target.value}); setErrors({...errors, end_hour: null}) }} className={`input-field !py-2.5 text-sm ${errors.end_hour ? '!border-red-400' : ''}`}>
                    {Array.from({length: 24}, (_, i) => {
                      const ampm = i >= 12 ? 'PM' : 'AM';
                      const hour12 = i % 12 || 12;
                      return <option key={i} value={i}>{hour12}:00 {ampm}</option>;
                    })}
                  </select>
                  {errors.end_hour && <p className="text-red-500 text-xs mt-1">{errors.end_hour}</p>}
                </div>

                <div className="flex items-end h-[62px]">
                  <button type="submit" disabled={addingDoc} className="btn-primary w-full text-sm !py-2.5 disabled:opacity-50 flex items-center justify-center">
                    {addingDoc ? <div className="w-4 h-4 border-2 border-gray-800 dark:border-white border-t-transparent rounded-full animate-spin mr-2" /> : null}
                    {addingDoc ? 'Adding...' : 'Add Doctor'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {loadingDoc ? (
            <div className="text-center py-12 text-gray-400">Loading doctors...</div>
          ) : doctors.length === 0 ? (
            <div className="text-center py-12"><span className="text-4xl block mb-3">🩺</span><p className="text-gray-400">No doctors yet. Add one above!</p></div>
          ) : (
            <div className="grid gap-2">
              {doctors.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/40 border border-transparent dark:border-gray-700/50 rounded-xl hover:bg-blue-50/50 dark:hover:bg-gray-750 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 bg-blue-100 dark:bg-blue-500/20 rounded-full flex items-center justify-center font-bold text-blue-700 dark:text-blue-400">{doc.name.charAt(0)}</div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{doc.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {doc.specialization} &middot; {doc.start_hour % 12 || 12}:00 {doc.start_hour >= 12 ? 'PM' : 'AM'} – {doc.end_hour % 12 || 12}:00 {doc.end_hour >= 12 ? 'PM' : 'AM'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-medium px-2.5 py-1 rounded-full border border-blue-100 dark:border-blue-500/30">
                      {appointments.filter(a => a.doctor_id === doc.id).length} appts
                    </span>
                    <button onClick={() => setRemoveDocModalOpen(doc)} className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-500/10 p-2 rounded-lg transition-all text-sm font-medium">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Appointments Tab ───────────────────────────────────────────── */}
      {activeTab === 'appointments' && (
        <div className="card p-6 animate-fade-in">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">All Appointments</h2>
          {loadingAppt ? (
            <div className="text-center py-12 text-gray-400">Loading...</div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-12"><span className="text-4xl block mb-3">📭</span><p className="text-gray-400">No appointments booked yet.</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100 dark:border-gray-700">
                  <th className="pb-3 font-semibold">Patient</th>
                  <th className="pb-3 font-semibold">Doctor</th>
                  <th className="pb-3 font-semibold">Date & Time</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr></thead>
                <tbody>
                  {appointments
                    .sort((a, b) => new Date(b.slot) - new Date(a.slot))
                    .map((a) => {
                      const isPast = new Date(a.slot) < new Date();
                      return (
                        <tr key={a.id} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50/50 dark:hover:bg-gray-800 transition-colors">
                          <td className="py-3.5">
                            <div className="flex items-center gap-2 text-gray-900 dark:text-gray-200">
                              <div className="w-7 h-7 bg-green-100 dark:bg-green-500/20 rounded-full flex items-center justify-center text-xs font-bold text-green-700 dark:text-green-400">
                                {a.patient?.name?.charAt(0) || '?'}
                              </div>
                              {a.patient?.name || `#${a.patient_id}`}
                            </div>
                          </td>
                          <td className="py-3.5 text-gray-600 dark:text-gray-400">{a.doctor?.name || `#${a.doctor_id}`}</td>
                          <td className="py-3.5 text-gray-600 dark:text-gray-400">{formatSlot(a.slot)}</td>
                          <td className="py-3.5">
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                              a.status === 'SCHEDULED' ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/30' :
                              a.status === 'COMPLETED' ? 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-500/30' :
                              'bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/30'
                            }`}>
                              {a.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right whitespace-nowrap">
                            {a.status === 'SCHEDULED' && (
                              <div className="flex items-center justify-end gap-2">
                                {new Date() >= new Date(a.slot) && (
                                  <button disabled={completeSubmitting === a.id} onClick={() => handleComplete(a.id)} className="btn-primary !py-1 !px-2 !text-[10px] disabled:opacity-50">
                                    {completeSubmitting === a.id ? '...' : 'Complete'}
                                  </button>
                                )}
                                
                                <div className="relative group/reschedule inline-block">
                                  <button 
                                    onClick={() => {
                                      const isWithin1Hour = new Date(a.slot) - new Date() <= 3600000;
                                      if (isWithin1Hour) return;
                                      setRescheduleDate(a.slot.split('T')[0]);
                                      setRescheduleSlot(a.slot.split('.')[0]);
                                      setRescheduleModalOpen(a);
                                    }}
                                    disabled={new Date(a.slot) - new Date() <= 3600000}
                                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 text-xs font-medium hover:bg-gray-100 dark:hover:bg-gray-800 px-2 py-1 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    Edit
                                  </button>
                                  {new Date(a.slot) - new Date() <= 3600000 && (
                                    <div className="absolute right-0 bottom-full mb-1 px-2 py-1 bg-gray-900 text-white text-[10px] rounded opacity-0 group-hover/reschedule:opacity-100 transition-opacity z-10 pointer-events-none">
                                      Locked ({"<"}1 hr)
                                    </div>
                                  )}
                                </div>

                                <button onClick={() => setCancelModalOpen(a.id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-xs font-medium hover:bg-red-50 dark:hover:bg-red-500/10 px-2 py-1 rounded-lg transition-colors">
                                  Cancel
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Cancel Appt Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">⚠️</div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Cancel Appointment?</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Are you sure you want to cancel this appointment? This action cannot be undone.</p>
              <div className="flex justify-center gap-3">
                <button onClick={() => setCancelModalOpen(null)} className="px-5 py-2 font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors">Keep it</button>
                <button onClick={() => { handleCancelAppt(cancelModalOpen); setCancelModalOpen(null); }} className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-all shadow-sm hover:shadow active:scale-95">Yes, Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Remove Doctor Modal */}
      {removeDocModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">🗑️</div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Remove Provider?</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Delete <span className="font-bold text-gray-700 dark:text-gray-200">{removeDocModalOpen.name}</span>? This will also permanently cancel all their pending appointments.</p>
              <div className="flex justify-center gap-3">
                <button onClick={() => setRemoveDocModalOpen(null)} className="px-5 py-2 font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors">Cancel</button>
                <button onClick={() => { handleRemoveDoctor(removeDocModalOpen.id); setRemoveDocModalOpen(null); }} className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-all shadow-sm hover:shadow active:scale-95">Delete Provider</button>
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

export default AdminDashboard;
