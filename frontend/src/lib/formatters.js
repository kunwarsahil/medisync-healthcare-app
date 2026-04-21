import { format, parseISO, isValid } from 'date-fns';

/* ── Date/Time Formatters ──────────────────────────── */

export const formatAppointmentSlot = (slotValue) => {
  if (!slotValue) return '—';
  const dateObj = typeof slotValue === 'string' ? parseISO(slotValue) : slotValue;
  return isValid(dateObj) ? format(dateObj, 'MMM d, yyyy · h:mm a') : '—';
};

export const formatDateLabel = (slotValue) => {
  if (!slotValue) return '—';
  const dateObj = typeof slotValue === 'string' ? parseISO(slotValue) : slotValue;
  return isValid(dateObj) ? format(dateObj, 'MMM d, yyyy') : '—';
};

export const formatTimeLabel = (slotValue) => {
  if (!slotValue) return '—';
  const dateObj = typeof slotValue === 'string' ? parseISO(slotValue) : slotValue;
  return isValid(dateObj) ? format(dateObj, 'h:mm a') : '—';
};

/* ── Badge Style Helpers ───────────────────────────── */

export const getRoleBadgeStyle = (roleValue) => {
  switch (roleValue) {
    case 'ADMIN':  return 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300';
    case 'DOCTOR': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
    default:       return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300';
  }
};

export const getStatusBadgeStyle = (statusValue) => {
  switch (statusValue) {
    case 'SCHEDULED': return 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
    case 'COMPLETED': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300';
    case 'CANCELLED': return 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400';
    default: return 'bg-slate-100 text-slate-600';
  }
};

/* ── Utility Formatters ────────────────────────────── */

export const formatWorkingHours = (startHour, endHour) => {
  const renderHour = (h) => `${h % 12 || 12}:00 ${h >= 12 ? 'PM' : 'AM'}`;
  return `${renderHour(startHour)} – ${renderHour(endHour)}`;
};
