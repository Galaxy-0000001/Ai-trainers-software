import { http } from './http';

const base = (trainerId) => `/trainers/${trainerId}/projects`;

export const projectsApi = {
  list: (trainerId) => http.get(base(trainerId)),
  create: (trainerId, project) => http.post(base(trainerId), project),
  update: (trainerId, projectId, project) => http.put(`${base(trainerId)}/${projectId}`, project),
  remove: (trainerId, projectId) => http.delete(`${base(trainerId)}/${projectId}`),
};
