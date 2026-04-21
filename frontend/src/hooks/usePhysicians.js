import { useState, useEffect, useCallback } from 'react';
import physicianApiService from '../gateway/physicianGateway';

const usePhysicianRegistry = (shouldFetchOnMount = false) => {
  const [physicianList, setPhysicianList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPhysicianList = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await physicianApiService.fetchAllPhysicians();
      setPhysicianList(response.data);
    } catch (fetchError) { console.error('Failed to fetch physicians:', fetchError); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { if (shouldFetchOnMount) fetchPhysicianList(); }, [shouldFetchOnMount, fetchPhysicianList]);

  const registerNewPhysician = async (physicianData) => {
    const response = await physicianApiService.registerPhysician(physicianData);
    setPhysicianList(prevList => [...prevList, response.data]);
    return response.data;
  };

  const removePhysicianById = async (physicianId) => {
    await physicianApiService.deletePhysicianById(physicianId);
    setPhysicianList(prevList => prevList.filter(physician => physician.id !== physicianId));
  };

  return {
    physicianList,
    isLoading,
    fetchPhysicianList,
    registerNewPhysician,
    removePhysicianById,
  };
};

export default usePhysicianRegistry;
