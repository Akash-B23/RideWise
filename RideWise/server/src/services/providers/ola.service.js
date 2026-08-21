const mockRides = require('./__mocks__/ola.mock.json');
const { createProviderAdapter } = require('./adapter');

const catalog = mockRides.map((ride) => ({
  vehicle_type: ride.vehicle_type,
  rating: ride.rating,
}));

const adapter = createProviderAdapter('ola', catalog);

function getRides(pickup, destination, context = {}) {
  return adapter.getRides(pickup, destination, context);
}

module.exports = { getRides, id: 'ola' };
