import { http, toQuery } from './http';

export const trainersApi = {
  /** filters: { search, status } */
  list: (filters = {}) => http.get(`/trainers${toQuery(filters)}`),
  get: (trainerId) => http.get(`/trainers/${trainerId}`),
  create: (trainer) => http.post('/trainers', trainer),
  update: (trainerId, trainer) => http.put(`/trainers/${trainerId}`, trainer),
  remove: (trainerId) => http.delete(`/trainers/${trainerId}`),
};
