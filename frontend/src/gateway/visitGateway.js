import apiClient from './httpClient';

const visitApiService = {
  fetchUserVisits: () =>
    apiClient.get('/appointments/'),

  fetchAllVisits: () =>
    apiClient.get('/appointments/'),

  createVisitBooking: (bookingPayload) =>
    apiClient.post('/appointments/', bookingPayload),

  cancelVisitById: (visitId) =>
    apiClient.delete(`/appointments/${visitId}`),

  rescheduleVisitById: (visitId, reschedulePayload) =>
    apiClient.put(`/appointments/${visitId}`, reschedulePayload),

  updateVisitStatus: (visitId, statusPayload) =>
    apiClient.patch(`/appointments/${visitId}/status`, statusPayload),
};

export default visitApiService;
