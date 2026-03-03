import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5001',
  withCredentials: true,
});

export const getMe = () => api.get('/auth/me');
export const getActivities = () => api.get('/strava/activities');
export const getStats = () => api.get('/strava/stats');
export const getCoachInsight = (activities, profile) => api.post('/ai/coach', { activities, profile });
export const logout = () => api.get('/auth/logout');