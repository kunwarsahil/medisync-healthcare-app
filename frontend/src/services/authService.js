import api from './api';

const authService = {
  login: (email, password) => {
    // Backend uses OAuth2PasswordRequestForm which expects form-data with 'username' field
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);
    return api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  },
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

export default authService;
