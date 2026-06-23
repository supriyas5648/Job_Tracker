import api from './api.js';

/** Exchanges a Google auth-code for an app JWT + user. */
export const googleLogin = (code) =>
  api.post('/auth/google', { code }).then((r) => r.data);

/** Returns the currently authenticated user. */
export const fetchMe = () => api.get('/auth/me').then((r) => r.data.user);

/** Updates the user's daily scan time ("HH:mm"). */
export const updateScanTime = (scanTime) =>
  api.patch('/auth/me', { scanTime }).then((r) => r.data.user);

/** Connects Gmail using an auth-code (when not done at login). */
export const connectGmail = (code) =>
  api.post('/gmail/connect', { code }).then((r) => r.data);

/** Triggers an on-demand inbox scan. */
export const triggerScan = () => api.post('/gmail/scan').then((r) => r.data);
