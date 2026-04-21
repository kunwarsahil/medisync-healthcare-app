import React, { createContext, useContext } from 'react';

const ThemePreferenceContext = createContext(null);

export const useThemePreference = () => {
  const ctx = useContext(ThemePreferenceContext);
  if (!ctx) throw new Error('useThemePreference must be inside ThemePreferenceProvider');
  return ctx;
};

export const ThemePreferenceProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const storedPreference = localStorage.getItem('ms_theme');
    if (storedPreference) return storedPreference === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem('ms_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const toggleThemeMode = () => setIsDarkMode(prev => !prev);

  return (
    <ThemePreferenceContext.Provider value={{ isDarkMode, toggleThemeMode }}>
      {children}
    </ThemePreferenceContext.Provider>
  );
};
