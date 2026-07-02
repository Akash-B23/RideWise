const mockRides = require('./__mocks__/rapido.mock.json');

function applyVariance(rides) {
  return rides.map((ride) => ({
    fare: Math.round((ride.fare + (Math.random() * 16 - 8)) * 100) / 100,
    eta: Math.max(1, ride.eta + Math.floor(Math.random() * 3) - 1),
    rating: ride.rating,
    availability: ride.availability,
    vehicle_type: ride.vehicle_type,
  }));
}

function getRides(pickup, destination) {
  void pickup;
  void destination;

  return applyVariance(mockRides);
}

module.exports = { getRides };
