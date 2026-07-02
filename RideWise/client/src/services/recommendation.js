import api from './api';

export async function getRecommendation(searchId) {
  return api.get(`/api/recommendation/${searchId}`);
}
