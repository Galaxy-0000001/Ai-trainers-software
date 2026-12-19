import { http } from './http';

export const authApi = {
  loginAdmin: (credentials) => http.post('/auth/admin/login', credentials),
  loginTrainer: (credentials) => http.post('/auth/trainer/login', credentials),
  loginLead: (credentials) => http.post('/auth/lead/login', credentials),
  me: () => http.get('/auth/me'),
};
