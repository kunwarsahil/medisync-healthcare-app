import { useEffect, useRef } from 'react';

const useAutoRefresh = (refreshCallback, intervalMs = 30000) => {
  const callbackRef = useRef(refreshCallback);
  callbackRef.current = refreshCallback;

  useEffect(() => {
    const refreshTimer = setInterval(() => callbackRef.current(), intervalMs);
    return () => clearInterval(refreshTimer);
  }, [intervalMs]);
};

export default useAutoRefresh;
