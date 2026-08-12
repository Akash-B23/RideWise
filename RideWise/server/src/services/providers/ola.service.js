const mockRides = require('./__mocks__/ola.mock.json');
const {
  drawSurge,
  drawNoise,
  calcMarketFare,
  calcTripEta,
} = require('./pricing');

const VEHICLE_RATES = {
  Mini: { base: 40, perKm: 13, perMin: 1.2 },
  Sedan: { base: 60, perKm: 17, perMin: 1.6 },
  Bike: { base: 22, perKm: 8, perMin: 0.7 },
};

const PICKUP_WAIT = {
  Mini: [4, 7],
  Sedan: [3, 6],
  Bike: [5, 9],
};

const SURGE_RANGE = [0.85, 1.35];

function getRides(pickup, destination, routeMetrics = {}) {
  void pickup;
  void destination;

  const distanceKm = Number(routeMetrics.distanceKm) || 0;
  const durationMin = Number(routeMetrics.durationMin) || 0;
  const surge = drawSurge(SURGE_RANGE);

  return mockRides.map((ride) => {
    const rates = VEHICLE_RATES[ride.vehicle_type] || VEHICLE_RATES.Mini;
    return {
      fare: calcMarketFare(distanceKm, durationMin, rates, {
        surge,
        noise: drawNoise(0.04),
        minFare: 35,
      }),
      eta: calcTripEta(
        durationMin,
        PICKUP_WAIT[ride.vehicle_type] || PICKUP_WAIT.Mini
      ),
      rating: ride.rating,
      availability: ride.availability,
      vehicle_type: ride.vehicle_type,
    };
  });
}

module.exports = { getRides };
