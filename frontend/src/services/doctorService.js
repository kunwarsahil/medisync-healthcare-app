import api from './api';

const doctorService = {
  getAll: () => api.get('/doctors/'),
  create: (data) => api.post('/doctors/', data),
  delete: (id) => api.delete(`/doctors/${id}`),
  getBookedSlots: (id) => api.get(`/doctors/${id}/slots`),
};

export default doctorService;
