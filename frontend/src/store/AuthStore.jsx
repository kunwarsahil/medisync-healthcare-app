import React, { createContext, useState, useEffect, useCallback } from 'react';
import authApiService from '../gateway/authGateway';

export const AuthSessionContext = createContext(null);

export const AuthSessionProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ms_user')); } catch { return null; }
  });
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('ms_token'));
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    const verifyStoredSession = async () => {
      if (!authToken) { setIsVerifying(false); return; }
      try {
        const profileResponse = await authApiService.fetchCurrentProfile();
        setCurrentUser(profileResponse.data);
        localStorage.setItem('ms_user', JSON.stringify(profileResponse.data));
      } catch {
        localStorage.removeItem('ms_token');
        localStorage.removeItem('ms_user');
        setAuthToken(null);
        setCurrentUser(null);
      } finally { setIsVerifying(false); }
    };
    verifyStoredSession();
  }, [authToken]);

  const handleSignIn = useCallback(async (emailAddress, passwordValue) => {
    const authResponse = await authApiService.authenticateUser(emailAddress, passwordValue);
    const { access_token, user: authenticatedUser } = authResponse.data;
    localStorage.setItem('ms_token', access_token);
    localStorage.setItem('ms_user', JSON.stringify(authenticatedUser));
    setAuthToken(access_token);
    setCurrentUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const handleSignUp = useCallback(async (registrationData) => {
    const registrationResponse = await authApiService.createAccount(registrationData);
    return registrationResponse.data;
  }, []);

  const handleSignOut = useCallback(() => {
    localStorage.removeItem('ms_token');
    localStorage.removeItem('ms_user');
    setAuthToken(null);
    setCurrentUser(null);
  }, []);

  const isAuthenticated = !!authToken && !!currentUser;
  const isAdminRole = currentUser?.role === 'ADMIN';
  const isDoctorRole = currentUser?.role === 'DOCTOR';
  const isPatientRole = currentUser?.role === 'USER';

  return (
    <AuthSessionContext.Provider value={{
      currentUser, authToken, isVerifying,
      handleSignIn, handleSignUp, handleSignOut,
      isAuthenticated, isAdminRole, isDoctorRole, isPatientRole,
    }}>
      {children}
    </AuthSessionContext.Provider>
  );
};
