import apiClient from './httpClient';

const authApiService = {
  authenticateUser: (email, password) =>
    apiClient.post('/auth/login', { email, password }),

  createAccount: ({ name, email, password, role }) =>
    apiClient.post('/auth/register', { name, email, password, role }),

  fetchCurrentProfile: () =>
    apiClient.get('/auth/me'),
};

export default authApiService;
