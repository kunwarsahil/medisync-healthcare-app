import api from './api';

const appointmentService = {
  getAll: () => api.get('/appointments/'),
  book: (data) => api.post('/appointments/', data),
  cancel: (id) => api.delete(`/appointments/${id}`),
};

export default appointmentService;
