import api from './api.js';

/** Lists applications with optional filters: {status, platform, search, sort}. */
export const getApplications = (params = {}) =>
  api.get('/applications', { params }).then((r) => r.data);

/** Returns dashboard statistics. */
export const getStats = () =>
  api.get('/applications/stats').then((r) => r.data);

/** Returns a single application by id. */
export const getApplication = (id) =>
  api.get(`/applications/${id}`).then((r) => r.data.application);

/** Updates fields on an application. */
export const updateApplication = (id, updates) =>
  api.patch(`/applications/${id}`, updates).then((r) => r.data.application);

/** Deletes an application. */
export const deleteApplication = (id) =>
  api.delete(`/applications/${id}`).then((r) => r.data);
