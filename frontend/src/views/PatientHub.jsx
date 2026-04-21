import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useVisitManager from '../hooks/useVisits';
import usePhysicianRegistry from '../hooks/usePhysicians';
import useAutoRefresh from '../hooks/usePolling';
import MetricCard from '../ui/StatCard';
import ConfirmationModal from '../ui/Modal';
import StatusBadge from '../ui/Badge';
import AppointmentLifecycle from '../ui/StatusTimeline';
import { CardSkeleton } from '../ui/Skeleton';
import { formatAppointmentSlot, getStatusBadgeStyle } from '../lib/formatters';

const PatientDashboardView = () => {
  const { visitRecords, isLoading: isVisitsLoading, upcomingVisits, pastVisits, totalVisitCount, cancelVisitById, rescheduleVisitById, refreshVisitRecords } = useVisitManager(true);
  const { physicianList, isLoading: isPhysiciansLoading } = usePhysicianRegistry(true);
  const [visitToCancelId, setVisitToCancelId] = useState(null);
  const [visitToRescheduleId, setVisitToRescheduleId] = useState(null);
  const [rescheduleSlotValue, setRescheduleSlotValue] = useState('');
  const [expandedVisitId, setExpandedVisitId] = useState(null);

  useAutoRefresh(() => refreshVisitRecords(), 30000);

  const handleVisitCancellation = async () => { try { await cancelVisitById(visitToCancelId); toast.success('Cancelled'); } catch (cancelError) { toast.error(cancelError.response?.data?.detail || 'Failed'); } setVisitToCancelId(null); };
  const handleVisitReschedule = async () => {
    if (!rescheduleSlotValue) { toast.error('Pick a new slot'); return; }
    try { await rescheduleVisitById(visitToRescheduleId, { slot: new Date(rescheduleSlotValue).toISOString() }); toast.success('Rescheduled'); }
    catch (rescheduleError) { toast.error(rescheduleError.response?.data?.detail || 'Failed'); }
    setVisitToRescheduleId(null); setRescheduleSlotValue('');
  };

  if (isVisitsLoading || isPhysiciansLoading) return <div className="page-inner"><CardSkeleton count={4} /></div>;

  return (
    <div className="page-inner animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between page-header">
        <div><h1 className="page-title">My Dashboard</h1><p className="page-subtitle">Manage your healthcare appointments</p></div>
        <Link to="/schedule" className="btn-primary text-sm mt-3 sm:mt-0">+ Book New Visit</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-list">
        <MetricCard icon="📋" label="Total Visits" value={totalVisitCount} accent="blue" />
        <MetricCard icon="⏳" label="Upcoming" value={upcomingVisits.length} accent="cyan" />
        <MetricCard icon="✅" label="Completed" value={pastVisits.filter(record => record.status === 'COMPLETED').length} accent="green" />
        <MetricCard icon="👨‍⚕️" label="Physicians" value={physicianList.length} accent="purple" />
      </div>

      <h2 className="text-[15px] font-bold text-slate-900 dark:text-white mb-4">Upcoming Visits</h2>
      {upcomingVisits.length === 0 ? (
        <div className="card p-10 text-center mb-8"><p className="text-slate-400 mb-4 text-sm">No upcoming appointments</p><Link to="/schedule" className="btn-primary text-sm">Book your first visit</Link></div>
      ) : (
        <div className="space-y-4 mb-8">
          {upcomingVisits.map(visitRecord => (
            <div key={visitRecord.id} className="card-hover animate-fade-up overflow-hidden">
              <div className="p-5 flex items-start gap-4">
                <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-500/20 flex-shrink-0">
                  {visitRecord.doctor?.name?.split(' ')[1]?.[0] || 'D'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div><h3 className="font-bold text-sm text-slate-900 dark:text-white">{visitRecord.doctor?.name || 'Physician'}</h3><p className="text-[13px] text-slate-500 dark:text-slate-400">{visitRecord.doctor?.specialization}</p></div>
                    <StatusBadge className={getStatusBadgeStyle(visitRecord.status)}>{visitRecord.status}</StatusBadge>
                  </div>
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-2">{formatAppointmentSlot(visitRecord.slot)}</p>
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => setExpandedVisitId(expandedVisitId === visitRecord.id ? null : visitRecord.id)} className="btn-ghost text-xs !py-1 !px-2">{expandedVisitId === visitRecord.id ? 'Hide Status' : 'View Status'}</button>
                    <button onClick={() => setVisitToRescheduleId(visitRecord.id)} className="btn-secondary text-xs !py-1 !px-3">Reschedule</button>
                    <button onClick={() => setVisitToCancelId(visitRecord.id)} className="text-xs text-red-500 hover:underline px-2 py-1 font-medium">Cancel</button>
                  </div>
                </div>
              </div>
              {expandedVisitId === visitRecord.id && (
                <div className="px-5 pb-5 animate-fade-up"><AppointmentLifecycle status={visitRecord.status} slot={visitRecord.slot} doctorName={visitRecord.doctor?.name} /></div>
              )}
            </div>
          ))}
        </div>
      )}

      {pastVisits.length > 0 && (
        <>
          <h2 className="text-[15px] font-bold text-slate-900 dark:text-white mb-4">Past Visits</h2>
          <div className="space-y-3">
            {pastVisits.map(visitRecord => (
              <div key={visitRecord.id} className="card animate-fade-up overflow-hidden">
                <div className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-xl flex items-center justify-center font-bold text-sm text-slate-500 flex-shrink-0">{visitRecord.doctor?.name?.split(' ')[1]?.[0] || 'D'}</div>
                  <div className="flex-1 min-w-0"><p className="font-semibold text-sm text-slate-800 dark:text-white truncate">{visitRecord.doctor?.name}</p><p className="text-xs text-slate-500 mt-0.5">{formatAppointmentSlot(visitRecord.slot)}</p></div>
                  <StatusBadge className={getStatusBadgeStyle(visitRecord.status)}>{visitRecord.status}</StatusBadge>
                  <button onClick={() => setExpandedVisitId(expandedVisitId === visitRecord.id ? null : visitRecord.id)} className="btn-ghost text-xs !py-1 !px-2">{expandedVisitId === visitRecord.id ? 'Hide' : 'Status'}</button>
                </div>
                {expandedVisitId === visitRecord.id && (<div className="px-4 pb-4 animate-fade-up"><AppointmentLifecycle status={visitRecord.status} slot={visitRecord.slot} doctorName={visitRecord.doctor?.name} /></div>)}
              </div>
            ))}
          </div>
        </>
      )}

      <ConfirmationModal open={!!visitToCancelId} onClose={() => setVisitToCancelId(null)} title="Cancel Visit" confirmLabel="Cancel Visit" onConfirm={handleVisitCancellation} danger>Are you sure?</ConfirmationModal>
      <ConfirmationModal open={!!visitToRescheduleId} onClose={() => { setVisitToRescheduleId(null); setRescheduleSlotValue(''); }} title="Reschedule Visit" confirmLabel="Reschedule" onConfirm={handleVisitReschedule}>
        <div className="mt-2"><label className="text-xs font-semibold text-slate-500 mb-1.5 block">New date & time</label><input type="datetime-local" value={rescheduleSlotValue} onChange={e => setRescheduleSlotValue(e.target.value)} className="input-field text-sm" /></div>
      </ConfirmationModal>
    </div>
  );
};

export default PatientDashboardView;
