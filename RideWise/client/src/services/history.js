import api from './api';

export async function getHistory(params = {}) {
  return api.get('/api/history', { params });
}
