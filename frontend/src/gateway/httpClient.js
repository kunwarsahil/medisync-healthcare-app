import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

/* ── Global loader hook reference (injected by App.js via LoaderBridge) ── */
let _triggerLoaderStart = null;
let _triggerLoaderEnd = null;

export const injectLoaderHandlers = (startFn, endFn) => {
  _triggerLoaderStart = startFn;
  _triggerLoaderEnd = endFn;
};

/* ── Request interceptor: attach JWT + trigger loader ── */
apiClient.interceptors.request.use((requestConfig) => {
  const authToken = localStorage.getItem('ms_token');
  if (authToken) requestConfig.headers.Authorization = `Bearer ${authToken}`;
  _triggerLoaderStart?.();
  return requestConfig;
});

/* ── Response interceptor: handle 401 + stop loader ── */
apiClient.interceptors.response.use(
  (response) => { _triggerLoaderEnd?.(); return response; },
  (error) => {
    _triggerLoaderEnd?.();
    if (error.response?.status === 401) {
      localStorage.removeItem('ms_token');
      localStorage.removeItem('ms_user');
      const currentPath = window.location.pathname;
      if (!['/signin', '/signup', '/'].includes(currentPath)) {
        window.location.href = '/signin';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
