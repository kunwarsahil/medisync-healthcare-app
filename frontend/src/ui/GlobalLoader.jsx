import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

const LoaderCtx = createContext(null);

export const useGlobalLoader = () => {
  const ctx = useContext(LoaderCtx);
  if (!ctx) throw new Error('useGlobalLoader must be inside GlobalLoaderProvider');
  return ctx;
};

/**
 * GlobalLoader — a thin NProgress-style bar at the very top of the viewport.
 * Call show() / hide() from gateway interceptors.
 */
export const GlobalLoaderProvider = ({ children }) => {
  const [count, setCount] = useState(0);
  const show = useCallback(() => setCount(c => c + 1), []);
  const hide = useCallback(() => setCount(c => Math.max(0, c - 1)), []);
  const loading = count > 0;

  return (
    <LoaderCtx.Provider value={{ show, hide, loading }}>
      {loading && <ProgressBar />}
      {children}
    </LoaderCtx.Provider>
  );
};

const ProgressBar = () => {
  const [width, setWidth] = useState(10);
  const timer = useRef(null);

  useEffect(() => {
    timer.current = setInterval(() => {
      setWidth(w => {
        if (w >= 90) return w;
        return w + Math.random() * 12;
      });
    }, 300);
    return () => clearInterval(timer.current);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] h-[3px]">
      <div
        className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/20 rounded-r-full transition-all duration-300 ease-out"
        style={{ width: `${Math.min(width, 95)}%` }}
      />
    </div>
  );
};
