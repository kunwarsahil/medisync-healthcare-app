import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import usePhysicianRegistry from '../hooks/usePhysicians';
import useVisitManager from '../hooks/useVisits';
import useAutoRefresh from '../hooks/usePolling';
import MetricCard from '../ui/StatCard';
import ConfirmationModal from '../ui/Modal';
import StatusBadge from '../ui/Badge';
import FilterableSearchBar from '../ui/SearchBar';
import PageNavigator from '../ui/Pagination';
import { CardSkeleton } from '../ui/Skeleton';
import { formatAppointmentSlot, getStatusBadgeStyle, formatWorkingHours } from '../lib/formatters';

const RECORDS_PER_PAGE = 8;
const CHART_PALETTE = ['#3B82F6', '#06B6D4', '#10B981', '#F59E0B', '#8B5CF6', '#F43F5E'];

const AdminDashboardView = () => {
  const { physicianList, isLoading: isPhysiciansLoading, registerNewPhysician, removePhysicianById } = usePhysicianRegistry(true);
  const { visitRecords, isLoading: isVisitsLoading, cancelVisitById, totalVisitCount, refreshVisitRecords } = useVisitManager(true);
  const [activeTabId, setActiveTabId] = useState('overview');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [physicianToDeleteId, setPhysicianToDeleteId] = useState(null);
  const [visitToCancelId, setVisitToCancelId] = useState(null);
  const [physicianFormData, setPhysicianFormData] = useState({ name: '', specialization: '', start_hour: 9, end_hour: 17 });
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPageIndex, setCurrentPageIndex] = useState(1);

  useAutoRefresh(() => refreshVisitRecords(), 30000);
  const updateFormField = (fieldName) => (event) => setPhysicianFormData(prevData => ({ ...prevData, [fieldName]: event.target.value }));

  const handlePhysicianSubmit = async () => {
    try { await registerNewPhysician({ ...physicianFormData, start_hour: +physicianFormData.start_hour, end_hour: +physicianFormData.end_hour }); toast.success('Physician added'); setIsAddModalOpen(false); setPhysicianFormData({ name: '', specialization: '', start_hour: 9, end_hour: 17 }); }
    catch (submitError) { toast.error(submitError.response?.data?.detail || 'Failed'); }
  };
  const handlePhysicianRemove = async () => { try { await removePhysicianById(physicianToDeleteId); toast.success('Removed'); } catch (removeError) { toast.error(removeError.response?.data?.detail || 'Failed'); } setPhysicianToDeleteId(null); };
  const handleVisitCancellation = async () => { try { await cancelVisitById(visitToCancelId); toast.success('Cancelled'); } catch (cancelError) { toast.error(cancelError.response?.data?.detail || 'Failed'); } setVisitToCancelId(null); };

  const visitsPerPhysicianData = physicianList.map(physician => ({ name: physician.name.replace('Dr. ', ''), visitCount: visitRecords.filter(visit => visit.doctor_id === physician.id).length }));
  const visitStatusDistribution = ['SCHEDULED', 'COMPLETED', 'CANCELLED'].map(statusType => ({ name: statusType, value: visitRecords.filter(visit => visit.status === statusType).length })).filter(dataPoint => dataPoint.value > 0);
  const scheduledVisitCount = visitRecords.filter(record => record.status === 'SCHEDULED').length;
  const completedVisitCount = visitRecords.filter(record => record.status === 'COMPLETED').length;

  const filteredVisitRecords = visitRecords.filter(record => { const queryLower = searchQuery.toLowerCase(); return !queryLower || (record.doctor?.name || '').toLowerCase().includes(queryLower) || (record.patient?.name || '').toLowerCase().includes(queryLower); });
  const totalPageCount = Math.ceil(filteredVisitRecords.length / RECORDS_PER_PAGE);
  const paginatedVisitRecords = filteredVisitRecords.slice((currentPageIndex - 1) * RECORDS_PER_PAGE, currentPageIndex * RECORDS_PER_PAGE);

  const dashboardTabs = [{ id: 'overview', label: 'Overview' }, { id: 'physicians', label: 'Physicians' }, { id: 'visits', label: 'All Visits' }];

  if (isPhysiciansLoading || isVisitsLoading) return <div className="page-inner"><CardSkeleton count={4} /></div>;

  return (
    <div className="page-inner animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between page-header">
        <div><h1 className="page-title">Dashboard</h1><p className="page-subtitle">Overview of your healthcare platform</p></div>
        <button onClick={() => setIsAddModalOpen(true)} className="btn-primary text-sm mt-3 sm:mt-0">+ Add Physician</button>
      </div>

      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl p-1 mb-8 w-fit">
        {dashboardTabs.map(tabItem => (
          <button key={tabItem.id} onClick={() => setActiveTabId(tabItem.id)}
            className={`px-4 py-2 rounded-lg text-[13px] font-semibold transition-all ${activeTabId === tabItem.id ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
            {tabItem.label}
          </button>
        ))}
      </div>

      {activeTabId === 'overview' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-list">
            <MetricCard icon="👨‍⚕️" label="Physicians" value={physicianList.length} accent="blue" />
            <MetricCard icon="📋" label="Total Visits" value={totalVisitCount} accent="cyan" />
            <MetricCard icon="📅" label="Scheduled" value={scheduledVisitCount} accent="amber" />
            <MetricCard icon="✅" label="Completed" value={completedVisitCount} accent="green" />
          </div>
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="card p-6"><h3 className="font-bold text-sm text-slate-900 dark:text-white mb-5">Visits per Physician</h3>
              <ResponsiveContainer width="100%" height={260}><BarChart data={visitsPerPhysicianData}><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }} /><Bar dataKey="visitCount" fill="#3B82F6" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer>
            </div>
            <div className="card p-6"><h3 className="font-bold text-sm text-slate-900 dark:text-white mb-5">Visit Status</h3>
              <ResponsiveContainer width="100%" height={260}><PieChart><Pie data={visitStatusDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>{visitStatusDistribution.map((_, idx) => <Cell key={idx} fill={CHART_PALETTE[idx % CHART_PALETTE.length]} />)}</Pie><Legend /></PieChart></ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {activeTabId === 'physicians' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 stagger-list">
          {physicianList.map(physician => (
            <div key={physician.id} className="card-hover p-5 animate-fade-up">
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-500/20">{physician.name.charAt(0)}</div>
                <button onClick={() => setPhysicianToDeleteId(physician.id)} className="text-xs text-red-500 hover:underline font-medium">Remove</button>
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">{physician.name}</h3>
              <p className="text-[13px] text-slate-500 dark:text-slate-400">{physician.specialization}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">{formatWorkingHours(physician.start_hour, physician.end_hour)}</p>
            </div>
          ))}
        </div>
      )}

      {activeTabId === 'visits' && (
        <>
          <FilterableSearchBar placeholder="Search physician or patient..." onSearchChange={queryValue => { setSearchQuery(queryValue); setCurrentPageIndex(1); }} />
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-100 dark:border-slate-700">
                <th className="text-left px-5 py-3 text-[12px] font-semibold text-slate-400 uppercase tracking-wider">Patient</th>
                <th className="text-left px-5 py-3 text-[12px] font-semibold text-slate-400 uppercase tracking-wider">Physician</th>
                <th className="text-left px-5 py-3 text-[12px] font-semibold text-slate-400 uppercase tracking-wider">Slot</th>
                <th className="text-left px-5 py-3 text-[12px] font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-5 py-3"></th>
              </tr></thead>
              <tbody>{paginatedVisitRecords.map(visitRecord => (
                <tr key={visitRecord.id} className="border-b border-slate-50 dark:border-slate-700/40 hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-slate-800 dark:text-white">{visitRecord.patient?.name || '—'}</td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{visitRecord.doctor?.name || '—'}</td>
                  <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 text-[13px]">{formatAppointmentSlot(visitRecord.slot)}</td>
                  <td className="px-5 py-3.5"><StatusBadge className={getStatusBadgeStyle(visitRecord.status)}>{visitRecord.status}</StatusBadge></td>
                  <td className="px-5 py-3.5 text-right">{visitRecord.status === 'SCHEDULED' && <button onClick={() => setVisitToCancelId(visitRecord.id)} className="text-xs text-red-500 hover:underline font-medium">Cancel</button>}</td>
                </tr>
              ))}{paginatedVisitRecords.length === 0 && <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-400">No visits found</td></tr>}</tbody>
            </table>
          </div>
          <PageNavigator currentPage={currentPageIndex} totalPages={totalPageCount} onPageChange={setCurrentPageIndex} />
        </>
      )}

      <ConfirmationModal open={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add Physician" confirmLabel="Add" onConfirm={handlePhysicianSubmit}>
        <div className="space-y-3 mt-2">
          <input placeholder="Full name" value={physicianFormData.name} onChange={updateFormField('name')} className="input-field text-sm" />
          <input placeholder="Specialization" value={physicianFormData.specialization} onChange={updateFormField('specialization')} className="input-field text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-semibold text-slate-500 mb-1 block">Start hour</label><input type="number" min={0} max={23} value={physicianFormData.start_hour} onChange={updateFormField('start_hour')} className="input-field text-sm" /></div>
            <div><label className="text-xs font-semibold text-slate-500 mb-1 block">End hour</label><input type="number" min={0} max={23} value={physicianFormData.end_hour} onChange={updateFormField('end_hour')} className="input-field text-sm" /></div>
          </div>
        </div>
      </ConfirmationModal>
      <ConfirmationModal open={!!physicianToDeleteId} onClose={() => setPhysicianToDeleteId(null)} title="Remove Physician" confirmLabel="Remove" onConfirm={handlePhysicianRemove} danger>This will permanently remove the physician and all their appointments.</ConfirmationModal>
      <ConfirmationModal open={!!visitToCancelId} onClose={() => setVisitToCancelId(null)} title="Cancel Visit" confirmLabel="Cancel Visit" onConfirm={handleVisitCancellation} danger>Are you sure you want to cancel this appointment?</ConfirmationModal>
    </div>
  );
};

export default AdminDashboardView;
