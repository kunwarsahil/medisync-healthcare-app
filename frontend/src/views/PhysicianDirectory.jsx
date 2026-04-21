import React, { useState } from 'react';
import usePhysicianRegistry from '../hooks/usePhysicians';
import FilterableSearchBar from '../ui/SearchBar';
import PageNavigator from '../ui/Pagination';
import { CardSkeleton } from '../ui/Skeleton';
import { formatWorkingHours } from '../lib/formatters';

const PHYSICIANS_PER_PAGE = 9;

const PhysicianBrowseView = () => {
  const { physicianList, isLoading } = usePhysicianRegistry(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const [currentPageIndex, setCurrentPageIndex] = useState(1);

  const availableSpecialties = [...new Set(physicianList.map(physician => physician.specialization))];
  const filteredPhysicians = physicianList.filter(physician => {
    const queryLower = searchQuery.toLowerCase();
    return (!queryLower || physician.name.toLowerCase().includes(queryLower) || physician.specialization.toLowerCase().includes(queryLower)) && (!specialtyFilter || physician.specialization === specialtyFilter);
  });
  const totalPageCount = Math.ceil(filteredPhysicians.length / PHYSICIANS_PER_PAGE);
  const paginatedPhysicians = filteredPhysicians.slice((currentPageIndex - 1) * PHYSICIANS_PER_PAGE, currentPageIndex * PHYSICIANS_PER_PAGE);

  if (isLoading) return <div className="page-inner"><CardSkeleton count={6} /></div>;

  return (
    <div className="page-inner animate-fade-up">
      <div className="page-header"><h1 className="page-title">Physician Directory</h1><p className="page-subtitle">Browse specialists and find the right physician</p></div>

      <FilterableSearchBar placeholder="Search by name or specialty..." onSearchChange={queryValue => { setSearchQuery(queryValue); setCurrentPageIndex(1); }}
        filterOptions={availableSpecialties} activeFilterValue={specialtyFilter} onFilterSelect={filterValue => { setSpecialtyFilter(filterValue); setCurrentPageIndex(1); }} />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 stagger-list">
        {paginatedPhysicians.map(physician => (
          <div key={physician.id} className="card-hover p-5 group animate-fade-up">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center text-white font-bold text-lg group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-blue-500/20 flex-shrink-0">{physician.name.charAt(0)}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{physician.name}</h3>
                <span className="inline-block mt-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">{physician.specialization}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[13px] text-slate-500 dark:text-slate-400">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {formatWorkingHours(physician.start_hour, physician.end_hour)}
            </div>
          </div>
        ))}
      </div>

      {filteredPhysicians.length === 0 && <div className="card p-12 text-center text-slate-400"><p className="text-lg mb-1">No physicians found</p><p className="text-sm">Try adjusting your search or filters</p></div>}

      <PageNavigator currentPage={currentPageIndex} totalPages={totalPageCount} onPageChange={setCurrentPageIndex} />
    </div>
  );
};

export default PhysicianBrowseView;
