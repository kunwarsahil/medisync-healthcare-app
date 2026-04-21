import { useContext } from 'react';
import { AuthSessionContext } from '../store/AuthStore';

const useAuthSession = () => {
  const sessionContext = useContext(AuthSessionContext);
  if (!sessionContext) throw new Error('useAuthSession must be used within AuthSessionProvider');
  return sessionContext;
};

export default useAuthSession;
