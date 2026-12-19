import { http } from './http';

const base = (trainerId) => `/trainers/${trainerId}/projects`;

export const projectsApi = {
  list: (trainerId) => http.get(base(trainerId)),
  create: (trainerId, project) => http.post(base(trainerId), project),
  update: (trainerId, projectId, project) => http.put(`${base(trainerId)}/${projectId}`, project),
  remove: (trainerId, projectId) => http.delete(`${base(trainerId)}/${projectId}`),
  /** Add the next week to a project. */
  addWeek: (trainerId, projectId, week) => http.post(`${base(trainerId)}/${projectId}/entries`, week),
  /** Admin: correct or remove one week. */
  updateEntry: (trainerId, projectId, entryId, entry) =>
    http.put(`${base(trainerId)}/${projectId}/entries/${entryId}`, entry),
  removeEntry: (trainerId, projectId, entryId) => http.delete(`${base(trainerId)}/${projectId}/entries/${entryId}`),
};
