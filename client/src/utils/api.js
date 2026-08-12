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
export const getWeeklyAnalytics = (type = "all", range = "all") =>
  api.get(`/analytics/weekly?type=${type}&range=${range}`);
export const getAnalyticsSummary = (range = "all") =>
  api.get(`/analytics/summary?range=${range}`);
export const getActivityTypeBreakdown = (range = "all") =>
  api.get(`/analytics/activity-types?range=${range}`);
export const getTrainingTrend = (type = "all", range = "all") =>
  api.get(`/analytics/trend?type=${type}&range=${range}`);
export const getPaceAnalysis = (range = "all") =>
  api.get(`/analytics/pace?range=${range}`);
export const getPaceTrend = (range = "all") =>
  api.get(`/analytics/pace-trend?range=${range}`);
export const getWeeklyPerformance = (range = "all") =>
  api.get(`/analytics/performance?range=${range}`);