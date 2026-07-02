import api from './api.js';

export async function login(username, password) {
  const { data } = await api.post('/auth/login', { username, password });
  return data; // { success, token, user }
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data;
}
