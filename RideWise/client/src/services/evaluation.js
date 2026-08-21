import api from './api';

export async function getEvaluation() {
  return api.get('/api/evaluation');
}
