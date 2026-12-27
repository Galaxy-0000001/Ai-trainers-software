import { http, toQuery } from './http';

export const notesApi = {
  list: (filters = {}) => http.get(`/notes${toQuery(filters)}`),
  create: (note) => http.post('/notes', note),
  update: (noteId, note) => http.put(`/notes/${noteId}`, note),
  setStatus: (noteId, status) => http.patch(`/notes/${noteId}/status`, { status }),
  remove: (noteId) => http.delete(`/notes/${noteId}`),
};
