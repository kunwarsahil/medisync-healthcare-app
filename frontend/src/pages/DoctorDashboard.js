import React, { useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import useDoctors from '../hooks/useDoctors';
import useAppointments from '../hooks/useAppointments';
import { formatSlot, formatDate, getGreeting, getRoleBadgeColor } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const { doctors, fetchDoctors } = useDoctors();
  const { appointments, fetchAppointments, loading } = useAppointments();

  useEffect(() => { fetchDoctors(); fetchAppointments(); }, [fetchDoctors, fetchAppointments]);

  // ── Derived Stats ─────────────────────────────────────────────────────
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppts = appointments.filter((a) => a.slot?.startsWith(todayStr));
  const upcomingAppts = appointments.filter((a) => new Date(a.slot) >= new Date()).sort((a, b) => new Date(a.slot) - new Date(b.slot));
  const completedAppts = appointments.filter((a) => new Date(a.slot) < new Date());
  const uniquePatients = new Set(appointments.map((a) => a.patient_id)).size;

  // ── Chart Data: appointments per day (next 7 days) ────────────────────
  const dayMap = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const key = d.toISOString().split('T')[0];
    dayMap[key] = { date: formatDate(key + 'T00:00:00'), count: 0 };
  }
  appointments.forEach((a) => {
    const key = a.slot?.split('T')[0];
    if (dayMap[key]) dayMap[key].count++;
  });
  const weekData = Object.values(dayMap);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload?.length) {
      return (
        <div className="bg-gray-800 text-white text-xs px-3 py-2 rounded-lg shadow-lg">
          <p className="font-semibold">{payload[0].payload.date}</p>
          <p>{payload[0].value} appointment{payload[0].value !== 1 ? 's' : ''}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="mb-8">
        <p className="text-sm text-gray-500">{getGreeting()}</p>
        <div className="flex items-center gap-3 mt-1">
          <h1 className="text-3xl font-bold text-gray-900">{user?.name}</h1>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getRoleBadgeColor('DOCTOR')}`}>DOCTOR</span>
        </div>
      </div>

      {/* ── Stats Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Appointments', value: appointments.length, icon: '📋', color: 'from-blue-50 to-blue-100', text: 'text-blue-700' },
          { label: 'Today\'s Schedule', value: todayAppts.length, icon: '📅', color: 'from-green-50 to-green-100', text: 'text-green-700' },
          { label: 'Upcoming', value: upcomingAppts.length, icon: '⏰', color: 'from-amber-50 to-amber-100', text: 'text-amber-700' },
          { label: 'Unique Patients', value: uniquePatients, icon: '👥', color: 'from-purple-50 to-purple-100', text: 'text-purple-700' },
        ].map((s) => (
          <div key={s.label} className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 border border-white/60`}>
            <div className="flex items-center justify-between mb-3"><span className="text-2xl">{s.icon}</span></div>
            <p className={`text-3xl font-bold ${s.text}`}>{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── Weekly Chart ───────────────────────────────────────────────── */}
      <div className="card p-6 mb-8">
        <h3 className="text-lg font-bold text-gray-900 mb-1">This Week's Schedule</h3>
        <p className="text-sm text-gray-400 mb-4">Appointments for the next 7 days</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={weekData} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#9CA3AF' }} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(96, 165, 250, 0.1)' }} />
            <Bar dataKey="count" fill="#60A5FA" radius={[6, 6, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Today's Patients ───────────────────────────────────────────── */}
      {todayAppts.length > 0 && (
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xl font-bold text-gray-900">Today's Patients</h2>
            <span className="bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full">{todayAppts.length}</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {todayAppts.map((a) => (
              <div key={a.id} className="flex items-center gap-4 p-4 bg-green-50 rounded-xl border border-green-100">
                <div className="w-11 h-11 bg-green-200 rounded-full flex items-center justify-center font-bold text-green-800">
                  {a.patient?.name?.charAt(0) || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{a.patient?.name || `Patient #${a.patient_id}`}</p>
                  <p className="text-sm text-gray-500">{formatSlot(a.slot)}</p>
                </div>
                <span className="bg-green-200 text-green-800 text-xs font-bold px-3 py-1 rounded-full flex-shrink-0">Now</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── All Appointments ───────────────────────────────────────────── */}
      <div className="card p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">All Appointments</h2>
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-4xl mb-4 block">📭</span>
            <p className="text-gray-500 font-medium">No appointments yet</p>
            <p className="text-sm text-gray-400 mt-1">When patients book with you, they'll appear here.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Upcoming */}
            {upcomingAppts.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Upcoming</p>
                {upcomingAppts.map((a) => (
                  <div key={a.id} className="flex items-center justify-between p-4 bg-amber-50/50 rounded-xl mb-2 border border-amber-100/50">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center font-bold text-amber-700 text-sm">
                        {a.patient?.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{a.patient?.name || `Patient #${a.patient_id}`}</p>
                        <p className="text-sm text-gray-500">{formatSlot(a.slot)}</p>
                      </div>
                    </div>
                    <span className="bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full">Upcoming</span>
                  </div>
                ))}
              </div>
            )}
            {/* Completed */}
            {completedAppts.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Completed</p>
                {completedAppts.slice(0, 10).map((a) => (
                  <div key={a.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-2 opacity-70">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-500 text-sm">
                        {a.patient?.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-700">{a.patient?.name || `Patient #${a.patient_id}`}</p>
                        <p className="text-sm text-gray-400">{formatSlot(a.slot)}</p>
                      </div>
                    </div>
                    <span className="bg-gray-200 text-gray-500 text-xs font-bold px-3 py-1 rounded-full">Done</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
