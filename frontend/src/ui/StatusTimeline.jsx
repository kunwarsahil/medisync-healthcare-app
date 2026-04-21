import React from 'react';
import StatusBadge from './Badge';
import { getStatusBadgeStyle, formatAppointmentSlot } from '../lib/formatters';

/**
 * AppointmentLifecycle — horizontal timeline showing appointment status workflow.
 * SCHEDULED: Booked → Confirmed → (waiting)
 * COMPLETED: Booked → Confirmed → Completed ✓
 * CANCELLED: Booked → Cancelled ✕
 */

const LIFECYCLE_STEPS = {
  SCHEDULED: [
    { key: 'booked', label: 'Booked', isComplete: true },
    { key: 'confirmed', label: 'Confirmed', isComplete: true },
    { key: 'completed', label: 'Completed', isComplete: false },
  ],
  COMPLETED: [
    { key: 'booked', label: 'Booked', isComplete: true },
    { key: 'confirmed', label: 'Confirmed', isComplete: true },
    { key: 'completed', label: 'Completed', isComplete: true },
  ],
  CANCELLED: [
    { key: 'booked', label: 'Booked', isComplete: true },
    { key: 'cancelled', label: 'Cancelled', isComplete: true, isError: true },
  ],
};

const AppointmentLifecycle = ({ status, slot, doctorName }) => {
  const lifecycleSteps = LIFECYCLE_STEPS[status] || LIFECYCLE_STEPS.SCHEDULED;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[13px] font-bold text-slate-900 dark:text-white">Appointment Status</p>
          {doctorName && <p className="text-xs text-slate-500 mt-0.5">{doctorName} · {formatAppointmentSlot(slot)}</p>}
        </div>
        <StatusBadge className={getStatusBadgeStyle(status)}>{status}</StatusBadge>
      </div>

      <div className="flex items-center gap-0">
        {lifecycleSteps.map((stepItem, stepIndex) => (
          <React.Fragment key={stepItem.key}>
            <div className="flex flex-col items-center flex-shrink-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                stepItem.isError ? 'bg-red-500 text-white shadow-md shadow-red-500/25'
                  : stepItem.isComplete ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-400'
              }`}>
                {stepItem.isError ? '✕' : stepItem.isComplete ? '✓' : stepIndex + 1}
              </div>
              <span className={`text-[10px] font-semibold mt-1.5 ${
                stepItem.isError ? 'text-red-500' : stepItem.isComplete ? 'text-slate-900 dark:text-white' : 'text-slate-400'
              }`}>{stepItem.label}</span>
            </div>
            {stepIndex < lifecycleSteps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 rounded-full ${
                lifecycleSteps[stepIndex + 1]?.isComplete
                  ? lifecycleSteps[stepIndex + 1]?.isError ? 'bg-red-500' : 'bg-blue-600'
                  : 'bg-slate-200 dark:bg-slate-700'
              }`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className={`mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/50 text-xs ${
        status === 'CANCELLED' ? 'text-red-500' : status === 'COMPLETED' ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400'
      }`}>
        {status === 'SCHEDULED' && '⏳ This appointment is confirmed and waiting for the scheduled time.'}
        {status === 'COMPLETED' && '✅ This appointment has been completed successfully.'}
        {status === 'CANCELLED' && '❌ This appointment was cancelled.'}
      </div>
    </div>
  );
};

export default AppointmentLifecycle;
