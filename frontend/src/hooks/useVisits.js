import { useState, useEffect, useCallback, useMemo } from 'react';
import visitApiService from '../gateway/visitGateway';
import useAuthSession from './useSession';

const useVisitManager = (shouldFetchOnMount = false) => {
  const { isAdminRole } = useAuthSession();
  const [visitRecords, setVisitRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchVisitRecords = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = isAdminRole
        ? await visitApiService.fetchAllVisits()
        : await visitApiService.fetchUserVisits();
      setVisitRecords(response.data);
    } catch (fetchError) { console.error('Failed to fetch visits:', fetchError); }
    finally { setIsLoading(false); }
  }, [isAdminRole]);

  useEffect(() => { if (shouldFetchOnMount) fetchVisitRecords(); }, [shouldFetchOnMount, fetchVisitRecords]);

  const refreshVisitRecords = useCallback(() => fetchVisitRecords(), [fetchVisitRecords]);

  const createVisitBooking = async (bookingPayload) => {
    const response = await visitApiService.createVisitBooking(bookingPayload);
    setVisitRecords(prevRecords => [...prevRecords, response.data]);
    return response.data;
  };

  const cancelVisitById = async (visitId) => {
    await visitApiService.cancelVisitById(visitId);
    setVisitRecords(prevRecords => prevRecords.map(record =>
      record.id === visitId ? { ...record, status: 'CANCELLED' } : record
    ));
  };

  const rescheduleVisitById = async (visitId, reschedulePayload) => {
    const response = await visitApiService.rescheduleVisitById(visitId, reschedulePayload);
    setVisitRecords(prevRecords => prevRecords.map(record =>
      record.id === visitId ? response.data : record
    ));
    return response.data;
  };

  const updateVisitStatus = async (visitId, statusPayload) => {
    const response = await visitApiService.updateVisitStatus(visitId, statusPayload);
    setVisitRecords(prevRecords => prevRecords.map(record =>
      record.id === visitId ? response.data : record
    ));
    return response.data;
  };

  const upcomingVisits = useMemo(() =>
    visitRecords.filter(record => record.status === 'SCHEDULED')
      .sort((a, b) => new Date(a.slot) - new Date(b.slot)), [visitRecords]);

  const pastVisits = useMemo(() =>
    visitRecords.filter(record => record.status !== 'SCHEDULED')
      .sort((a, b) => new Date(b.slot) - new Date(a.slot)), [visitRecords]);

  return {
    visitRecords,
    isLoading,
    upcomingVisits,
    pastVisits,
    totalVisitCount: visitRecords.length,
    fetchVisitRecords,
    refreshVisitRecords,
    createVisitBooking,
    cancelVisitById,
    rescheduleVisitById,
    updateVisitStatus,
  };
};

export default useVisitManager;
