import { useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';

/**
 * Custom hook for doctor state management.
 *
 * Provides:
 * - doctors[]        — current list
 * - loading          — fetch in progress
 * - error            — last error message (or null)
 * - fetchDoctors()   — load once (deduped unless forced)
 * - refreshDoctors() — force-reload from API
 * - addDoctor(data)  — create + instant local append
 * - removeDoctor(id) — delete + instant local remove + cascade appointments
 *
 * @param {boolean} autoFetch — if true, fetches on mount (default: false)
 */
const useDoctors = (autoFetch = false) => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useDoctors must be used within AppProvider');

  const {
    doctors,
    loadingDoctors: loading,
    errorDoctors: error,
    fetchDoctors,
    refreshDoctors,
    addDoctor,
    removeDoctor,
  } = ctx;

  useEffect(() => {
    if (autoFetch) fetchDoctors();
  }, [autoFetch, fetchDoctors]);

  return {
    doctors,
    loading,
    error,
    fetchDoctors,
    refreshDoctors,
    addDoctor,
    removeDoctor,

    /** Derived helpers */
    getDoctorById: (id) => doctors.find((d) => d.id === id),
    doctorCount: doctors.length,
  };
};

export default useDoctors;
