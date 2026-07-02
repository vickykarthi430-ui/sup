import api from './api.js';

export async function getSubmissions({ search = '', page = 1, limit = 50 } = {}) {
  const { data } = await api.get('/submissions', { params: { search, page, limit } });
  return data; // { success, data, pagination }
}

export async function getSubmission(id) {
  const { data } = await api.get(`/submissions/${id}`);
  return data;
}

export async function createSubmission(payload) {
  const { data } = await api.post('/submissions', payload);
  return data;
}

export async function updateSubmission(id, payload) {
  const { data } = await api.put(`/submissions/${id}`, payload);
  return data;
}

export async function deleteSubmission(id) {
  const { data } = await api.delete(`/submissions/${id}`);
  return data;
}
