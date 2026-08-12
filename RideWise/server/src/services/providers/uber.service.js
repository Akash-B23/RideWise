const mockRides = require('./__mocks__/uber.mock.json');
const {
  drawSurge,
  drawNoise,
  calcMarketFare,
  calcTripEta,
} = require('./pricing');

const VEHICLE_RATES = {
  Go: { base: 45, perKm: 14, perMin: 1.4 },
  Premier: { base: 75, perKm: 20, perMin: 2.0 },
  Auto: { base: 32, perKm: 12, perMin: 1.0 },
};

const PICKUP_WAIT = {
  Go: [3, 6],
  Premier: [2, 5],
  Auto: [4, 8],
};

/** Provider-level demand/surge band for this search. */
const SURGE_RANGE = [0.85, 1.4];

function getRides(pickup, destination, routeMetrics = {}) {
  void pickup;
  void destination;

  const distanceKm = Number(routeMetrics.distanceKm) || 0;
  const durationMin = Number(routeMetrics.durationMin) || 0;
  const surge = drawSurge(SURGE_RANGE);

  return mockRides.map((ride) => {
    const rates = VEHICLE_RATES[ride.vehicle_type] || VEHICLE_RATES.Go;
    return {
      fare: calcMarketFare(distanceKm, durationMin, rates, {
        surge,
        noise: drawNoise(0.04),
        minFare: 40,
      }),
      eta: calcTripEta(
        durationMin,
        PICKUP_WAIT[ride.vehicle_type] || PICKUP_WAIT.Go
      ),
      rating: ride.rating,
      availability: ride.availability,
      vehicle_type: ride.vehicle_type,
    };
  });
}

module.exports = { getRides };
