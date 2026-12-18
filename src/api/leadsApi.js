import { http, toQuery } from './http';

export const leadsApi = {
  /** filters: { search, status: 'open' | 'converted' } */
  list: (filters = {}) => http.get(`/leads${toQuery(filters)}`),
  get: (leadId) => http.get(`/leads/${leadId}`),
  create: (lead) => http.post('/leads', lead),
  update: (leadId, lead) => http.put(`/leads/${leadId}`, lead),
  remove: (leadId) => http.delete(`/leads/${leadId}`),
  /** Creates a trainer from the lead. `trainer` is the full trainer form. Returns the trainer. */
  convert: (leadId, trainer) => http.post(`/leads/${leadId}/convert`, trainer),
};
