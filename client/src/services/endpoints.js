import { api } from './api.js';

export const publicApi = {
  getBootstrap: () => api.get('/public/bootstrap').then((r) => r.data.data),
  getResearchers: (params) => api.get('/researchers', { params }).then((r) => r.data.data),
  getResearcherBySlug: (slug) => api.get(`/researchers/${slug}`).then((r) => r.data.data),
  getResearchAreas: (params) => api.get('/research-areas', { params }).then((r) => r.data.data),
  getResearchAreaBySlug: (slug) => api.get(`/research-areas/${slug}`).then((r) => r.data.data),
  getProjects: (params) => api.get('/projects', { params }).then((r) => r.data),
  getProjectBySlug: (slug) => api.get(`/projects/${slug}`).then((r) => r.data.data),
  getPublications: (params) => api.get('/publications', { params }).then((r) => r.data),
  getPublicationBySlug: (slug) => api.get(`/publications/${slug}`).then((r) => r.data.data),
  getNews: (params) => api.get('/news', { params }).then((r) => r.data),
  getNewsBySlug: (slug) => api.get(`/news/${slug}`).then((r) => r.data.data),
  getEvents: (params) => api.get('/events', { params }).then((r) => r.data.data),
  submitContact: (payload) => api.post('/contact', payload).then((r) => r.data),
  submitApplication: (formData) =>
    api
      .post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
};

export const adminApi = {
  // Auth
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data.data),
  changePassword: (payload) => api.post('/auth/change-password', payload).then((r) => r.data),
  getOverview: () => api.get('/admin/overview').then((r) => r.data.data),

  // Settings & Homepage & Navigation
  getSettings: () => api.get('/settings').then((r) => r.data.data),
  updateSettings: (payload) => api.patch('/settings', payload).then((r) => r.data.data),
  getSections: () => api.get('/homepage-sections').then((r) => r.data.data),
  createSection: (payload) => api.post('/homepage-sections', payload).then((r) => r.data.data),
  updateSection: (id, payload) =>
    api.patch(`/homepage-sections/${id}`, payload).then((r) => r.data.data),
  reorderSections: (orderedIds) =>
    api.patch('/homepage-sections/reorder', { orderedIds }).then((r) => r.data.data),
  deleteSection: (id) => api.delete(`/homepage-sections/${id}`).then((r) => r.data),
  getNavigation: () => api.get('/navigation').then((r) => r.data.data),
  createNavigation: (payload) => api.post('/navigation', payload).then((r) => r.data.data),
  updateNavigation: (id, payload) =>
    api.patch(`/navigation/${id}`, payload).then((r) => r.data.data),
  deleteNavigation: (id) => api.delete(`/navigation/${id}`).then((r) => r.data),

  // People
  createResearcher: (payload) => api.post('/researchers', payload).then((r) => r.data.data),
  updateResearcher: (id, payload) =>
    api.patch(`/researchers/${id}`, payload).then((r) => r.data.data),
  deleteResearcher: (id) => api.delete(`/researchers/${id}`).then((r) => r.data),

  // Research Areas
  createResearchArea: (payload) => api.post('/research-areas', payload).then((r) => r.data.data),
  updateResearchArea: (id, payload) =>
    api.patch(`/research-areas/${id}`, payload).then((r) => r.data.data),
  deleteResearchArea: (id) => api.delete(`/research-areas/${id}`).then((r) => r.data),

  // Projects
  createProject: (payload) => api.post('/projects', payload).then((r) => r.data.data),
  updateProject: (id, payload) => api.patch(`/projects/${id}`, payload).then((r) => r.data.data),
  deleteProject: (id) => api.delete(`/projects/${id}`).then((r) => r.data),

  // Publications
  createPublication: (payload) => api.post('/publications', payload).then((r) => r.data.data),
  updatePublication: (id, payload) =>
    api.patch(`/publications/${id}`, payload).then((r) => r.data.data),
  deletePublication: (id) => api.delete(`/publications/${id}`).then((r) => r.data),

  // News & Activities (Events)
  createNews: (payload) => api.post('/news', payload).then((r) => r.data.data),
  updateNews: (id, payload) => api.patch(`/news/${id}`, payload).then((r) => r.data.data),
  deleteNews: (id) => api.delete(`/news/${id}`).then((r) => r.data),
  createEvent: (payload) => api.post('/events', payload).then((r) => r.data.data),
  updateEvent: (id, payload) => api.patch(`/events/${id}`, payload).then((r) => r.data.data),
  deleteEvent: (id) => api.delete(`/events/${id}`).then((r) => r.data),

  // Media
  getMedia: (params) => api.get('/media', { params }).then((r) => r.data),
  uploadMedia: (file, metadata = {}) => {
    const fd = new FormData();
    fd.append('file', file);
    if (metadata.category) fd.append('category', metadata.category);
    if (metadata.altText) fd.append('altText', metadata.altText);
    if (metadata.caption) fd.append('caption', metadata.caption);
    return api
      .post('/media/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.data);
  },
  replaceMedia: (id, file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api
      .put(`/media/${id}/replace`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.data);
  },
  updateMediaMeta: (id, payload) => api.patch(`/media/${id}`, payload).then((r) => r.data.data),
  deleteMedia: (id, force = false) =>
    api.delete(`/media/${id}`, { params: force ? { force: 'true' } : {} }).then((r) => r.data),

  // Messages
  getMessages: (params) => api.get('/contact', { params }).then((r) => r.data),
  updateMessage: (id, payload) => api.patch(`/contact/${id}`, payload).then((r) => r.data.data),
  deleteMessage: (id) => api.delete(`/contact/${id}`).then((r) => r.data),

  // Openings Applications
  getApplications: (params) => api.get('/applications', { params }).then((r) => r.data),
  getApplication: (id) => api.get(`/applications/${id}`).then((r) => r.data.data),
  downloadApplicationCv: (id) =>
    api.get(`/applications/${id}/cv`, { responseType: 'blob' }).then((r) => r.data),
  updateApplication: (id, payload) =>
    api.patch(`/applications/${id}`, payload).then((r) => r.data.data),
  deleteApplication: (id) => api.delete(`/applications/${id}`).then((r) => r.data),

  // Users & Audit Logs
  getUsers: () => api.get('/auth/users').then((r) => r.data.data),
  createUser: (payload) => api.post('/auth/users', payload).then((r) => r.data.data),
  updateUser: (id, payload) => api.patch(`/auth/users/${id}`, payload).then((r) => r.data.data),
  deleteUser: (id) => api.delete(`/auth/users/${id}`).then((r) => r.data),
  getAuditLogs: (params) => api.get('/auth/audit-logs', { params }).then((r) => r.data),
};
