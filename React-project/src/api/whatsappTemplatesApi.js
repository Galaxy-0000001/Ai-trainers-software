import { http } from './http';

export const whatsappTemplatesApi = {
  list: () => http.get('/whatsapp-templates'),
  create: (template) => http.post('/whatsapp-templates', template),
  update: (templateId, template) => http.put(`/whatsapp-templates/${templateId}`, template),
  remove: (templateId) => http.delete(`/whatsapp-templates/${templateId}`),
};
