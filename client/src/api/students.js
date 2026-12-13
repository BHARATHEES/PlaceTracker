import api from './client.js';

export const studentsApi = {
  // Profile
  getMe: () => api.get('/students/me').then((r) => r.data),
  updateMe: (payload) => api.put('/students/me', payload).then((r) => r.data),

  // Companies
  listCompanies: (params = {}) =>
    api.get('/students/companies', { params }).then((r) => r.data),
  getCompany: (id) => api.get(`/students/companies/${id}`).then((r) => r.data),

  // Applications
  apply: (payload) => api.post('/students/applications', payload).then((r) => r.data),
  listApplications: () => api.get('/students/applications').then((r) => r.data),
  getApplication: (id) => api.get(`/students/applications/${id}`).then((r) => r.data),

  // Interviews
  listInterviews: () => api.get('/students/interviews').then((r) => r.data),
  listApplicationInterviews: (applicationId) =>
    api.get(`/students/applications/${applicationId}/interviews`).then((r) => r.data),
  addInterview: (applicationId, payload) =>
    api.post(`/students/applications/${applicationId}/interviews`, payload).then((r) => r.data),
  updateInterview: (id, payload) => api.put(`/students/interviews/${id}`, payload).then((r) => r.data),
  deleteInterview: (id) => api.delete(`/students/interviews/${id}`).then((r) => r.data),

  // Preparation
  listPreparation: () => api.get('/students/preparation').then((r) => r.data),
  upsertPreparation: (payload) => api.post('/students/preparation', payload).then((r) => r.data),
  updatePreparation: (id, payload) => api.put(`/students/preparation/${id}`, payload).then((r) => r.data),
};
