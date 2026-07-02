import api from './api';

export async function searchRides({ pickup, destination, preference }) {
  return api.post('/api/rides/search', { pickup, destination, preference });
}
