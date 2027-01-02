import { http } from './http';

export const expensesApi = {
  list: () => http.get('/expenses'),
  create: (expense) => http.post('/expenses', expense),
  update: (expenseId, expense) => http.put(`/expenses/${expenseId}`, expense),
  remove: (expenseId) => http.delete(`/expenses/${expenseId}`),
};
