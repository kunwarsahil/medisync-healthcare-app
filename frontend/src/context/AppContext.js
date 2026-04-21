import React, { createContext, useContext, useState, useCallback } from 'react';
import doctorService from '../services/doctorService';
import appointmentService from '../services/appointmentService';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export default function AppProvider({ children }) {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState({ doctors: false, appointments: false });
  const [error, setError] = useState(null);

  const fetchDoctors = useCallback(async () => {
    setLoading(l => ({ ...l, doctors: true }));
    try {
      const res = await doctorService.getAll();
      setDoctors(res.data);
    } catch (err) { setError('Failed to load doctors'); }
    finally { setLoading(l => ({ ...l, doctors: false })); }
  }, []);

  const addDoctor = async (data) => {
    const res = await doctorService.create(data);
    setDoctors(prev => [...prev, res.data]);
    return res.data;
  };

  const removeDoctor = async (id) => {
    await doctorService.delete(id);
    setDoctors(prev => prev.filter(d => d.id !== id));
  };

  const fetchAppointments = useCallback(async () => {
    setLoading(l => ({ ...l, appointments: true }));
    try {
      const res = await appointmentService.getAll();
      setAppointments(res.data);
    } catch (err) { setError('Failed to load appointments'); }
    finally { setLoading(l => ({ ...l, appointments: false })); }
  }, []);

  const bookAppointment = async (data) => {
    const res = await appointmentService.book(data);
    setAppointments(prev => [...prev, res.data]);
    return res.data;
  };

  const cancelAppointment = async (id) => {
    await appointmentService.cancel(id);
    setAppointments(prev => prev.filter(a => a.id !== id));
  };

  return (
    <AppContext.Provider value={{
      doctors, appointments, loading, error,
      fetchDoctors, addDoctor, removeDoctor,
      fetchAppointments, bookAppointment, cancelAppointment,
    }}>
      {children}
    </AppContext.Provider>
  );
}
