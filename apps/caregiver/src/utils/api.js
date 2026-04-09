const BASE_URL = 'http://localhost:4000';

const request = async (path, options = {}) => {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json'
    },
    ...options
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || 'Request failed');
  }

  return payload;
};

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (email, password) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) }),
  getCaregivers: () => request('/caregivers'),
  getPatients: () => request('/patients'),
  addPatient: (name) => request('/patients', { method: 'POST', body: JSON.stringify({ name }) }),
  removePatient: (id) => request(`/patients/${id}`, { method: 'DELETE' }),
  getSchedules: () => request('/schedules'),
  addSchedule: (payload) => request('/schedules', { method: 'POST', body: JSON.stringify(payload) }),
  updateSchedule: (id, payload) => request(`/schedules/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  getLogs: () => request('/logs'),
  getDevice: () => request('/device')
};
