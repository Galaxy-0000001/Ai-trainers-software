import { http } from './http';

const base = (trainerId) => `/trainers/${trainerId}/projects`;

export const projectsApi = {
  list: (trainerId) => http.get(base(trainerId)),
  create: (trainerId, project) => http.post(base(trainerId), project),
  update: (trainerId, projectId, project) => http.put(`${base(trainerId)}/${projectId}`, project),
  /** Tasks + amount only. Trainers can only increase these. */
  updateProgress: (trainerId, projectId, progress) =>
    http.patch(`${base(trainerId)}/${projectId}/progress`, progress),
  remove: (trainerId, projectId) => http.delete(`${base(trainerId)}/${projectId}`),
};
