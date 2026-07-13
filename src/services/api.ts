import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Weather API calls
export const weatherApi = {
  getCurrentWeather: (cityId: string) => api.get(`/weather/current/${cityId}`),
  getWeatherSummary: () => api.get('/weather/summary'),
  getBulkWeather: (cities: any[]) => api.post('/weather/bulk', { cities }),
};

// Alerts API calls
export const alertsApi = {
  getAllAlerts: (params?: any) => api.get('/alerts', { params }),
  createAlert: (alertData: any) => api.post('/alerts', alertData),
  updateAlert: (id: string, updates: any) => api.patch(`/alerts/${id}`, updates),
  deleteAlert: (id: string) => api.delete(`/alerts/${id}`),
  getAlertStats: () => api.get('/alerts/stats'),
  getLiveFeed: () => api.get('/alerts/live-feed'),
};

// Supply Chain API calls
export const supplyApi = {
  getAllRequests: (params?: any) => api.get('/supply', { params }),
  createRequest: (requestData: any) => api.post('/supply', requestData),
  updateRequest: (id: string, updates: any) => api.patch(`/supply/${id}`, updates),
  getSupplyStats: () => api.get('/supply/stats'),
};

// Logistics API calls
export const logisticsApi = {
  getAllRoutes: (params?: any) => api.get('/logistics', { params }),
  createRoute: (routeData: any) => api.post('/logistics', routeData),
  updateRoute: (id: string, updates: any) => api.patch(`/logistics/${id}`, updates),
  getOptimizationSuggestions: () => api.get('/logistics/optimize'),
};

// Analytics API calls
export const analyticsApi = {
  getOverview: (timeRange?: string) => api.get('/analytics/overview', { params: { timeRange } }),
  getResponseTrends: (timeRange?: string) => api.get('/analytics/response-trends', { params: { timeRange } }),
  getPredictions: () => api.get('/analytics/predictions'),
};

// Flood Detection API calls
export const floodApi = {
  startScan: (batchSize?: number) => api.post('/flood/scan', { batchSize }),
  analyzeLocation: (latitude: number, longitude: number, cityName?: string) => 
    api.post('/flood/analyze', { latitude, longitude, cityName }),
  getSentinelTargets: () => api.get('/flood/sentinel-targets'),
};

// ── Banking API calls ─────────────────────────────────────────
export const bankingApi = {
  getDashboard:            ()                              => api.get('/banking/dashboard'),
  getBranches:             (params?: Record<string,string>) => api.get('/banking/branches', { params }),
  getBranch:               (id: string)                   => api.get(`/banking/branches/${id}`),
  getDistrictRisks:        ()                             => api.get('/banking/districts/risk'),
  getOfficers:             (params?: Record<string,string>) => api.get('/banking/officers', { params }),
  reassignOfficer:         (body: { officerId: string; targetBranchId: string; reason?: string }) =>
                             api.post('/banking/officers/reassign', body),
  getCustomers:            (params?: Record<string,string>) => api.get('/banking/customers', { params }),
  getRestructuring:        (body?: { customerIds?: string[]; maxPriority?: number }) =>
                             api.post('/banking/restructuring', body || {}),
  getAlerts:               ()                             => api.get('/banking/alerts'),
  getImpact:               ()                             => api.get('/banking/impact'),
};

// Error interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default api;