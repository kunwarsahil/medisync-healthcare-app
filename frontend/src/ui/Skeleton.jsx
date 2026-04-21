import React from 'react';

const Skeleton = ({ rows = 3, className = '' }) => (
  <div className={`space-y-3 ${className}`}>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="rounded-xl bg-slate-100 dark:bg-slate-800 animate-shimmer"
        style={{ height: '20px', width: i === rows - 1 ? '60%' : '100%' }} />
    ))}
  </div>
);

export const CardSkeleton = ({ count = 3 }) => (
  <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-700 animate-shimmer" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 rounded-lg bg-slate-100 dark:bg-slate-700 animate-shimmer" />
            <div className="h-3 w-1/2 rounded-lg bg-slate-100 dark:bg-slate-700 animate-shimmer" />
          </div>
        </div>
        <div className="h-3 w-full rounded-lg bg-slate-100 dark:bg-slate-700 animate-shimmer" />
      </div>
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="card overflow-hidden">
    <div className="p-5 space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 items-center">
          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 animate-shimmer flex-shrink-0" />
          <div className="h-4 flex-1 rounded-lg bg-slate-100 dark:bg-slate-700 animate-shimmer" />
          <div className="h-4 w-24 rounded-lg bg-slate-100 dark:bg-slate-700 animate-shimmer" />
          <div className="h-5 w-16 rounded-full bg-slate-100 dark:bg-slate-700 animate-shimmer" />
        </div>
      ))}
    </div>
  </div>
);

export default Skeleton;
