const uberService = require('./providers/uber.service');
const olaService = require('./providers/ola.service');
const rapidoService = require('./providers/rapido.service');
const { scoreRides } = require('../recommendation/scoring');
const { resolveTripRoute } = require('./geolocation.service');
const { predictFareEta } = require('./mlClient');

const PROVIDERS = [
  { id: 'uber', getRides: uberService.getRides },
  { id: 'ola', getRides: olaService.getRides },
  { id: 'rapido', getRides: rapidoService.getRides },
];

/** City ride-hailing rates (₹) — aligned with provider Go/Mini mid-tier. */
const CITY_RATES = {
  uber: { base: 45, perKm: 14, perMin: 1.4 },
  ola: { base: 40, perKm: 13, perMin: 1.2 },
  rapido: { base: 22, perKm: 8, perMin: 0.7 },
};

/** Mock Go fare used as a vehicle-tier reference (~Uber Go). */
const MOCK_GO_FARE = 149;

function scaleMockFare(provider, mockFare, distanceKm, durationMin = 0) {
  const rates = CITY_RATES[provider] || CITY_RATES.uber;
  const tier = Math.max(0.65, Math.min(mockFare / MOCK_GO_FARE, 1.85));
  const fare =
    (rates.base + rates.perKm * distanceKm + rates.perMin * durationMin) * tier;
  return Math.round(Math.max(35, fare) * 100) / 100;
}

function scaleMockEta(mockEta, distanceKm, durationMin = 0) {
  if (durationMin > 0) {
    return Math.max(3, Math.round(durationMin + (mockEta - 5) * 0.4));
  }
  const scaled = 3 + 2.1 * distanceKm + (mockEta - 5) * 0.4;
  return Math.max(3, Math.round(scaled));
}

function fetchProviderRides(provider, pickup, destination, routeMetrics) {
  return provider.getRides(pickup, destination, routeMetrics).map((ride) => ({
    ...ride,
    provider: provider.id,
  }));
}

async function attachPredictions(rides, route) {
  const settled = await Promise.allSettled(
    rides.map((ride) =>
      predictFareEta({
        provider: ride.provider,
        pickup_zone: route.pickup_zone,
        drop_zone: route.drop_zone,
        distance_km: route.distance_km ?? route.distanceKm,
        hour_of_day: route.hour_of_day,
        day_of_week: route.day_of_week,
      })
    )
  );

  const distanceKm = route.distance_km ?? route.distanceKm;
  const durationMin = route.duration_min ?? route.durationMin ?? 0;

  return rides.map((ride, index) => {
    const result = settled[index];
    const prediction =
      result.status === 'fulfilled' && result.value ? result.value : null;

    // User-facing + scoring fares come from provider distance/duration formula.
    const fare =
      ride.fare ||
      scaleMockFare(ride.provider, MOCK_GO_FARE, distanceKm, durationMin);
    const eta = ride.eta || scaleMockEta(5, distanceKm, durationMin);

    return {
      ...ride,
      base_fare: fare,
      base_eta: eta,
      fare,
      eta,
      predicted_fare: prediction ? prediction.predicted_fare : null,
      predicted_eta: prediction ? prediction.predicted_eta : null,
    };
  });
}

async function searchRides(pickup, destination, preference) {
  const route = await resolveTripRoute(pickup, destination);
  const routeMetrics = {
    distanceKm: route.distanceKm,
    durationMin: route.durationMin,
  };

  const settled = await Promise.allSettled(
    PROVIDERS.map((provider) =>
      Promise.resolve().then(() =>
        fetchProviderRides(provider, pickup, destination, routeMetrics)
      )
    )
  );

  const rides = settled
    .filter((result) => result.status === 'fulfilled')
    .flatMap((result) => result.value);

  if (rides.length === 0) {
    const error = new Error('All ride providers failed to return results');
    error.status = 502;
    error.code = 'PROVIDER_FAILURE';
    throw error;
  }

  const withPredictions = await attachPredictions(rides, route);
  const scoredRides = scoreRides(withPredictions, preference);

  return { rides: scoredRides, route };
}

function listProviders() {
  return PROVIDERS.map((provider) => ({
    id: provider.id,
    name: provider.id.charAt(0).toUpperCase() + provider.id.slice(1),
  }));
}

module.exports = { searchRides, listProviders, scaleMockFare, scaleMockEta };
