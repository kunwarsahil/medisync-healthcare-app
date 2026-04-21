import apiClient from './httpClient';

const physicianApiService = {
  fetchAllPhysicians: () =>
    apiClient.get('/doctors/'),

  registerPhysician: (physicianData) =>
    apiClient.post('/doctors/', physicianData),

  deletePhysicianById: (physicianId) =>
    apiClient.delete(`/doctors/${physicianId}`),

  fetchBookedSlots: (physicianId) =>
    apiClient.get(`/doctors/${physicianId}/slots`),
};

export default physicianApiService;
