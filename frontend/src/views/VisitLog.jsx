import React, { useState } from 'react';
import toast from 'react-hot-toast';
import useVisitManager from '../hooks/useVisits';
import useAutoRefresh from '../hooks/usePolling';
import FilterableSearchBar from '../ui/SearchBar';
import PageNavigator from '../ui/Pagination';
import ConfirmationModal from '../ui/Modal';
import StatusBadge from '../ui/Badge';
import AppointmentLifecycle from '../ui/StatusTimeline';
import { TableSkeleton } from '../ui/Skeleton';
import { formatAppointmentSlot, getStatusBadgeStyle } from '../lib/formatters';

const RECORDS_PER_PAGE = 10;

const VisitHistoryView = () => {
  const { visitRecords, isLoading, cancelVisitById, refreshVisitRecords } = useVisitManager(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilterValue, setStatusFilterValue] = useState('');
  const [currentPageIndex, setCurrentPageIndex] = useState(1);
  const [visitToCancelId, setVisitToCancelId] = useState(null);
  const [expandedVisitId, setExpandedVisitId] = useState(null);

  useAutoRefresh(() => refreshVisitRecords(), 30000);

  const filteredVisitRecords = visitRecords.filter(record => {
    const queryLower = searchQuery.toLowerCase();
    return (!queryLower || (record.doctor?.name || '').toLowerCase().includes(queryLower) || (record.patient?.name || '').toLowerCase().includes(queryLower)) && (!statusFilterValue || record.status === statusFilterValue);
  });
  const totalPageCount = Math.ceil(filteredVisitRecords.length / RECORDS_PER_PAGE);
  const paginatedVisitRecords = filteredVisitRecords.slice((currentPageIndex - 1) * RECORDS_PER_PAGE, currentPageIndex * RECORDS_PER_PAGE);

  const handleVisitCancellation = async () => { try { await cancelVisitById(visitToCancelId); toast.success('Cancelled'); } catch (cancelError) { toast.error(cancelError.response?.data?.detail || 'Failed'); } setVisitToCancelId(null); };

  if (isLoading) return <div className="page-inner"><TableSkeleton rows={6} /></div>;

  return (
    <div className="page-inner animate-fade-up">
      <div className="page-header"><h1 className="page-title">Visit Log</h1><p className="page-subtitle">All your appointments in one place</p></div>

      <FilterableSearchBar placeholder="Search by physician or patient..." onSearchChange={queryValue => { setSearchQuery(queryValue); setCurrentPageIndex(1); }}
        filterOptions={['SCHEDULED', 'COMPLETED', 'CANCELLED']} activeFilterValue={statusFilterValue} onFilterSelect={filterValue => { setStatusFilterValue(filterValue); setCurrentPageIndex(1); }} />

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-slate-100 dark:border-slate-700">
            <th className="text-left px-5 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Physician</th>
            <th className="text-left px-5 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Patient</th>
            <th className="text-left px-5 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Date & Time</th>
            <th className="text-left px-5 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Status</th>
            <th className="px-5 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-right">Actions</th>
          </tr></thead>
          <tbody>
            {paginatedVisitRecords.map(visitRecord => (
              <React.Fragment key={visitRecord.id}>
                <tr className="border-b border-slate-50 dark:border-slate-700/30 hover:bg-blue-50/30 dark:hover:bg-blue-950/10 transition-colors cursor-pointer"
                  onClick={() => setExpandedVisitId(expandedVisitId === visitRecord.id ? null : visitRecord.id)}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-[10px] flex-shrink-0 shadow-sm">{visitRecord.doctor?.name?.charAt(0) || 'D'}</div>
                      <span className="font-medium text-slate-800 dark:text-white text-[13px]">{visitRecord.doctor?.name || '—'}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-600 dark:text-slate-300">{visitRecord.patient?.name || '—'}</td>
                  <td className="px-5 py-3.5 text-[13px] text-slate-500 dark:text-slate-400">{formatAppointmentSlot(visitRecord.slot)}</td>
                  <td className="px-5 py-3.5"><StatusBadge className={getStatusBadgeStyle(visitRecord.status)}>{visitRecord.status}</StatusBadge></td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={(event) => { event.stopPropagation(); setExpandedVisitId(expandedVisitId === visitRecord.id ? null : visitRecord.id); }} className="btn-ghost text-xs !py-1 !px-2">{expandedVisitId === visitRecord.id ? 'Hide' : 'Details'}</button>
                      {visitRecord.status === 'SCHEDULED' && (<button onClick={(event) => { event.stopPropagation(); setVisitToCancelId(visitRecord.id); }} className="text-xs text-red-500 hover:underline font-medium">Cancel</button>)}
                    </div>
                  </td>
                </tr>
                {expandedVisitId === visitRecord.id && (
                  <tr className="bg-slate-50/50 dark:bg-slate-800/30"><td colSpan={5} className="px-5 py-4 animate-fade-up"><AppointmentLifecycle status={visitRecord.status} slot={visitRecord.slot} doctorName={visitRecord.doctor?.name} /></td></tr>
                )}
              </React.Fragment>
            ))}
            {paginatedVisitRecords.length === 0 && <tr><td colSpan={5} className="px-5 py-14 text-center text-slate-400 text-sm">No visits match your criteria</td></tr>}
          </tbody>
        </table>
      </div>

      <PageNavigator currentPage={currentPageIndex} totalPages={totalPageCount} onPageChange={setCurrentPageIndex} />
      <ConfirmationModal open={!!visitToCancelId} onClose={() => setVisitToCancelId(null)} title="Cancel Visit" confirmLabel="Cancel Visit" onConfirm={handleVisitCancellation} danger>Are you sure you want to cancel this appointment?</ConfirmationModal>
    </div>
  );
};

export default VisitHistoryView;
