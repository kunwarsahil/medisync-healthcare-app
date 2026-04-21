import React from 'react';

const StatCard = ({ icon, label, value, accent = 'blue', trend }) => {
  const colors = {
    blue:   'from-blue-500 to-blue-600 shadow-blue-500/25',
    cyan:   'from-cyan-500 to-teal-500 shadow-cyan-500/25',
    green:  'from-emerald-500 to-green-500 shadow-emerald-500/25',
    purple: 'from-violet-500 to-purple-500 shadow-violet-500/25',
    amber:  'from-amber-500 to-orange-500 shadow-amber-500/25',
    red:    'from-red-500 to-rose-500 shadow-red-500/25',
  };

  return (
    <div className="stat-card group">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${colors[accent]} shadow-lg flex items-center justify-center text-white text-lg group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
        {trend && (
          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${trend > 0 ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400' : 'text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="text-3xl font-extrabold text-slate-900 dark:text-white mb-0.5 tracking-tight">{value}</p>
      <p className="text-[13px] text-slate-500 dark:text-slate-400 font-medium">{label}</p>
    </div>
  );
};

export default StatCard;
