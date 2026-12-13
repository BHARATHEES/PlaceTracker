import api from './client.js';

export const adminApi = {
  // Profile
  getMe: () => api.get('/admin/me').then((r) => r.data),
  updateMe: (payload) => api.put('/admin/me', payload).then((r) => r.data),

  // Companies
  listCompanies: () => api.get('/admin/companies').then((r) => r.data),
  getCompany: (id) => api.get(`/admin/companies/${id}`).then((r) => r.data),
  createCompany: (payload) => api.post('/admin/companies', payload).then((r) => r.data),
  updateCompany: (id, payload) => api.put(`/admin/companies/${id}`, payload).then((r) => r.data),
  deleteCompany: (id) => api.delete(`/admin/companies/${id}`).then((r) => r.data),

  // Applications
  listApplications: (params = {}) =>
    api.get('/admin/applications', { params }).then((r) => r.data),
  getApplication: (id) => api.get(`/admin/applications/${id}`).then((r) => r.data),
  updateApplicationStatus: (id, status) =>
    api.patch(`/admin/applications/${id}/status`, { status }).then((r) => r.data),

  // Students
  listStudents: () => api.get('/admin/students').then((r) => r.data),
};
