import { http } from './http';

const base = (trainerId) => `/trainers/${trainerId}/payments`;

export const paymentsApi = {
  /** Returns { payments: [...], summary: [...per platform] } */
  list: (trainerId) => http.get(base(trainerId)),
  create: (trainerId, payment) => http.post(base(trainerId), payment),
  update: (trainerId, paymentId, payment) => http.put(`${base(trainerId)}/${paymentId}`, payment),
  updateCommission: (trainerId, paymentId, commission) =>
    http.patch(`${base(trainerId)}/${paymentId}/commission`, commission),
  getAttachment: (trainerId, paymentId) => http.get(`${base(trainerId)}/${paymentId}/attachment`),
  remove: (trainerId, paymentId) => http.delete(`${base(trainerId)}/${paymentId}`),
};
