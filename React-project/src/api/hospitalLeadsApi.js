import { http, toQuery } from './http';

export const hospitalLeadsApi = {
  list: (filters = {}) => http.get(`/hospital-leads${toQuery(filters)}`),
  create: (hospitalLead) => http.post('/hospital-leads', hospitalLead),
  update: (hospitalLeadId, hospitalLead) => http.put(`/hospital-leads/${hospitalLeadId}`, hospitalLead),
  remove: (hospitalLeadId) => http.delete(`/hospital-leads/${hospitalLeadId}`),
};
