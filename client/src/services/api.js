import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tenantos_token');
  const activeTenantId = localStorage.getItem('tenantos_active_tenant');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (activeTenantId) config.headers['x-tenant-id'] = activeTenantId;
  return config;
});

export default api;
