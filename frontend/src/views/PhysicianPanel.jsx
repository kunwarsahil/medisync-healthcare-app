import React from 'react';
import useVisitManager from '../hooks/useVisits';
import useAutoRefresh from '../hooks/usePolling';
import MetricCard from '../ui/StatCard';
import StatusBadge from '../ui/Badge';
import { CardSkeleton } from '../ui/Skeleton';
import { formatAppointmentSlot, getStatusBadgeStyle } from '../lib/formatters';

const PhysicianDashboardView = () => {
  const { visitRecords, isLoading, upcomingVisits, pastVisits, totalVisitCount, refreshVisitRecords } = useVisitManager(true);
  useAutoRefresh(() => refreshVisitRecords(), 30000);

  if (isLoading) return <div className="page-inner"><CardSkeleton count={3} /></div>;

  const todaysVisitRecords = visitRecords.filter(record => record.slot?.startsWith(new Date().toISOString().split('T')[0]));

  return (
    <div className="page-inner animate-fade-up">
      <div className="page-header">
        <h1 className="page-title">My Schedule</h1>
        <p className="page-subtitle">Your appointments and patient schedule</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-list">
        <MetricCard icon="📋" label="Total" value={totalVisitCount} accent="blue" />
        <MetricCard icon="📅" label="Today" value={todaysVisitRecords.length} accent="cyan" />
        <MetricCard icon="⏳" label="Upcoming" value={upcomingVisits.length} accent="amber" />
        <MetricCard icon="✅" label="Past" value={pastVisits.length} accent="green" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-[15px] font-bold text-slate-900 dark:text-white mb-4">Upcoming</h2>
          {upcomingVisits.length === 0 && <div className="card p-8 text-center text-slate-400 text-sm">No upcoming appointments</div>}
          <div className="space-y-3 stagger-list">
            {upcomingVisits.map(visitRecord => (
              <div key={visitRecord.id} className="card-hover p-4 flex items-center gap-4 animate-fade-up">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-md flex-shrink-0">
                  {visitRecord.patient?.name?.charAt(0) || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-slate-800 dark:text-white truncate">{visitRecord.patient?.name || 'Patient'}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{formatAppointmentSlot(visitRecord.slot)}</p>
                </div>
                <StatusBadge className={getStatusBadgeStyle(visitRecord.status)}>{visitRecord.status}</StatusBadge>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-[15px] font-bold text-slate-900 dark:text-white mb-4">Past</h2>
          {pastVisits.length === 0 && <div className="card p-8 text-center text-slate-400 text-sm">No past appointments</div>}
          <div className="space-y-3">
            {pastVisits.slice(0, 10).map(visitRecord => (
              <div key={visitRecord.id} className="card p-4 flex items-center gap-4 opacity-70">
                <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-xl flex items-center justify-center font-bold text-xs text-slate-500 flex-shrink-0">
                  {visitRecord.patient?.name?.charAt(0) || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-slate-800 dark:text-white truncate">{visitRecord.patient?.name || 'Patient'}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{formatAppointmentSlot(visitRecord.slot)}</p>
                </div>
                <StatusBadge className={getStatusBadgeStyle(visitRecord.status)}>{visitRecord.status}</StatusBadge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhysicianDashboardView;
