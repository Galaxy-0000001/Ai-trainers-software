import { http, toQuery } from './http';

export const trainersApi = {
  /** filters: { search, status, paymentStatus: 'waiting' | 'received' | 'no_payment' } */
  list: (filters = {}) => http.get(`/trainers${toQuery(filters)}`),
  /** { code: 'AIT-005' }: the next trainer ID in sequence */
  nextCode: () => http.get('/trainers/next-code'),
  get: (trainerId) => http.get(`/trainers/${trainerId}`),
  create: (trainer) => http.post('/trainers', trainer),
  update: (trainerId, trainer) => http.put(`/trainers/${trainerId}`, trainer),
  updateCheckIn: (trainerId, checkIn) => http.patch(`/trainers/${trainerId}/check-in`, checkIn),
  remove: (trainerId) => http.delete(`/trainers/${trainerId}`),
};
