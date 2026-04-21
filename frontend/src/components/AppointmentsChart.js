import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, LabelList,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';

const COLORS = ['#FCD34D', '#34D399', '#60A5FA', '#F472B6', '#A78BFA', '#FB923C', '#2DD4BF', '#818CF8'];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-gray-900 dark:bg-gray-700 text-white text-xs px-3 py-2 rounded-lg shadow-xl">
      <p className="font-semibold mb-0.5">{d.fullName}</p>
      <p>{d.value} appointment{d.value !== 1 ? 's' : ''}</p>
    </div>
  );
};

/**
 * Reusable chart that shows appointment counts per doctor.
 *
 * Props:
 *  - appointments  []   Array of appointment objects
 *  - doctors       []   Array of doctor objects (used to resolve name)
 *  - title         str  Chart heading (default: 'Appointments per Doctor')
 *  - height        num  Chart height in px (default: 220)
 *  - emptyMessage  str
 */
const AppointmentsChart = ({
  appointments = [],
  doctors = [],
  title = 'Appointments per Doctor',
  subtitle,
  height = 220,
  emptyMessage = 'No appointment data yet',
  className = '',
}) => {
  const { isDark } = useTheme();

  const chartData = useMemo(() => {
    const map = {};
    appointments.forEach((a) => {
      const doc = doctors.find((d) => d.id === a.doctor_id);
      const name = a.doctor?.name || doc?.name || `Doctor #${a.doctor_id}`;
      map[name] = (map[name] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, value]) => ({
        name: name.length > 13 ? name.slice(0, 12) + '…' : name,
        fullName: name,
        value,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10); // at most 10 bars
  }, [appointments, doctors]);

  const axisColor = isDark ? '#6B7280' : '#9CA3AF';
  const gridColor = isDark ? '#374151' : '#F3F4F6';

  return (
    <div className={`card p-6 ${className}`}>
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
        {subtitle && <p className="text-sm text-gray-400 mt-0.5">{subtitle}</p>}
      </div>

      {chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-gray-300 dark:text-gray-600" style={{ height }}>
          <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          <p className="text-sm">{emptyMessage}</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: axisColor }}
              axisLine={{ stroke: gridColor }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: axisColor }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(252,211,77,0.1)' }} />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={50}>
              {chartData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
              <LabelList
                dataKey="value"
                position="top"
                style={{ fontSize: 11, fill: axisColor, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default AppointmentsChart;
