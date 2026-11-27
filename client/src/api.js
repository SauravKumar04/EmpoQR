const API = import.meta.env.VITE_API_URL || 'http://localhost:3002';
export const apiUrl = (value) => value?.startsWith('http') ? value : `${API}${value || ''}`;
export async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, { credentials: 'include', ...options, headers: { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed.');
  return data;
}
export const authApi = { login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }), logout: () => request('/api/auth/logout', { method: 'POST' }), me: () => request('/api/auth/me') };
export const employeeApi = {
  create: (form) => request('/api/employees', { method: 'POST', body: form }), list: (search = '') => request(`/api/employees?search=${encodeURIComponent(search)}`),
  get: (id) => request(`/api/employees/${id}`), update: (id, form) => request(`/api/employees/${id}`, { method: 'PUT', body: form }),
  status: (id, isActive) => request(`/api/employees/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }), remove: (id) => request(`/api/employees/${id}`, { method: 'DELETE' }),
  public: (token) => request(`/api/public/employees/${token}`),
};
