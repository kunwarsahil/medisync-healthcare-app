import { useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';

/**
 * Custom hook for appointment state management.
 *
 * Provides:
 * - appointments[]          — current list (role-filtered by backend)
 * - loading                 — fetch in progress
 * - error                   — last error message (or null)
 * - fetchAppointments()     — load once (deduped unless forced)
 * - refreshAppointments()   — force-reload from API
 * - bookAppointment(data)   — create + instant local append
 * - cancelAppointment(id)   — delete + instant local remove
 *
 * @param {boolean} autoFetch — if true, fetches on mount (default: false)
 */
const useAppointments = (autoFetch = false) => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppointments must be used within AppProvider');

  const {
    appointments,
    loadingAppointments: loading,
    errorAppointments: error,
    fetchAppointments,
    refreshAppointments,
    bookAppointment,
    cancelAppointment,
    updateAppointment,
    updateAppointmentStatus,
  } = ctx;

  useEffect(() => {
    if (autoFetch) fetchAppointments();
  }, [autoFetch, fetchAppointments]);

  const now = new Date();

  return {
    appointments,
    loading,
    error,
    fetchAppointments,
    refreshAppointments,
    bookAppointment,
    cancelAppointment,
    updateAppointment,
    updateAppointmentStatus,

    /** Derived helpers */
    upcoming: appointments.filter((a) => new Date(a.slot) >= now && a.status === 'SCHEDULED'),
    past: appointments.filter((a) => new Date(a.slot) < now || a.status === 'COMPLETED' || a.status === 'CANCELLED'),
    todayCount: appointments.filter((a) => a.slot?.startsWith(now.toISOString().split('T')[0])).length,
    appointmentCount: appointments.length,
    getByDoctorId: (id) => appointments.filter((a) => a.doctor_id === id),
  };
};

export default useAppointments;
