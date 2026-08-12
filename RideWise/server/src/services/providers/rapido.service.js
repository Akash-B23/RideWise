const mockRides = require('./__mocks__/rapido.mock.json');
const {
  drawSurge,
  drawNoise,
  calcMarketFare,
  calcTripEta,
} = require('./pricing');

const VEHICLE_RATES = {
  Bike: { base: 22, perKm: 8, perMin: 0.7 },
  Auto: { base: 30, perKm: 11, perMin: 0.95 },
  Cab: { base: 48, perKm: 15, perMin: 1.4 },
};

const PICKUP_WAIT = {
  Bike: [6, 11],
  Auto: [5, 10],
  Cab: [5, 9],
};

/** Rapido can spike harder when bikes are scarce. */
const SURGE_RANGE = [0.9, 1.5];

function getRides(pickup, destination, routeMetrics = {}) {
  void pickup;
  void destination;

  const distanceKm = Number(routeMetrics.distanceKm) || 0;
  const durationMin = Number(routeMetrics.durationMin) || 0;
  const surge = drawSurge(SURGE_RANGE);

  return mockRides.map((ride) => {
    const rates = VEHICLE_RATES[ride.vehicle_type] || VEHICLE_RATES.Bike;
    return {
      fare: calcMarketFare(distanceKm, durationMin, rates, {
        surge,
        noise: drawNoise(0.05),
        minFare: 30,
      }),
      eta: calcTripEta(
        durationMin,
        PICKUP_WAIT[ride.vehicle_type] || PICKUP_WAIT.Bike
      ),
      rating: ride.rating,
      availability: ride.availability,
      vehicle_type: ride.vehicle_type,
    };
  });
}

module.exports = { getRides };
