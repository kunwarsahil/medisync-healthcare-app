import React, { useState } from 'react';

const FilterableSearchBar = ({ placeholder = 'Search...', onSearchChange, filterOptions = [], activeFilterValue, onFilterSelect }) => {
  const [searchInputValue, setSearchInputValue] = useState('');

  const handleInputChange = (event) => {
    setSearchInputValue(event.target.value);
    onSearchChange?.(event.target.value);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      <div className="relative flex-1">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8" strokeWidth={1.8}/><path strokeLinecap="round" d="M21 21l-4.35-4.35" strokeWidth={1.8}/>
        </svg>
        <input type="text" value={searchInputValue} onChange={handleInputChange} placeholder={placeholder}
          className="input-field !pl-10 text-[13px]" />
      </div>
      {filterOptions.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          <button onClick={() => onFilterSelect?.('')}
            className={`text-xs font-semibold px-3.5 py-2 rounded-lg transition-all ${!activeFilterValue ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-blue-600'}`}>
            All
          </button>
          {filterOptions.map(filterOption => (
            <button key={filterOption} onClick={() => onFilterSelect?.(filterOption)}
              className={`text-xs font-semibold px-3.5 py-2 rounded-lg transition-all capitalize ${activeFilterValue === filterOption ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-blue-600'}`}>
              {filterOption}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default FilterableSearchBar;
