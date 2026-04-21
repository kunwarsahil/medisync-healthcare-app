import React, { createContext } from 'react';

export const AppDataContext = createContext(null);

export const AppDataProvider = ({ children }) => {
  return (
    <AppDataContext.Provider value={{}}>
      {children}
    </AppDataContext.Provider>
  );
};
