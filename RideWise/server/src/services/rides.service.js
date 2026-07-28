const uberService = require('./providers/uber.service');
const olaService = require('./providers/ola.service');
const rapidoService = require('./providers/rapido.service');
const { scoreRides } = require('../recommendation/scoring');
const { buildRouteFeatures } = require('./geolocation.service');
const { predictFareEta } = require('./mlClient');

const PROVIDERS = [
  { id: 'uber', getRides: uberService.getRides },
  { id: 'ola', getRides: olaService.getRides },
  { id: 'rapido', getRides: rapidoService.getRides },
];

function fetchProviderRides(provider, pickup, destination) {
  return provider.getRides(pickup, destination).map((ride) => ({
    ...ride,
    provider: provider.id,
  }));
}

async function attachPredictions(rides, pickup, destination) {
  const routeFeatures = buildRouteFeatures(pickup, destination);

  const settled = await Promise.allSettled(
    rides.map((ride) =>
      predictFareEta({
        provider: ride.provider,
        pickup_zone: routeFeatures.pickup_zone,
        drop_zone: routeFeatures.drop_zone,
        distance_km: routeFeatures.distance_km,
        hour_of_day: routeFeatures.hour_of_day,
        day_of_week: routeFeatures.day_of_week,
      })
    )
  );

  return rides.map((ride, index) => {
    const result = settled[index];
    const prediction =
      result.status === 'fulfilled' && result.value ? result.value : null;

    const predicted_fare = prediction ? prediction.predicted_fare : ride.fare;
    const predicted_eta = prediction ? prediction.predicted_eta : ride.eta;

    return {
      ...ride,
      base_fare: ride.fare,
      base_eta: ride.eta,
      predicted_fare,
      predicted_eta,
      // scoreRides reads fare/eta — use predicted (or mock fallback)
      fare: predicted_fare,
      eta: predicted_eta,
    };
  });
}

async function searchRides(pickup, destination, preference) {
  const settled = await Promise.allSettled(
    PROVIDERS.map((provider) =>
      Promise.resolve().then(() => fetchProviderRides(provider, pickup, destination))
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

  const withPredictions = await attachPredictions(rides, pickup, destination);
  return scoreRides(withPredictions, preference);
}

function listProviders() {
  return PROVIDERS.map((provider) => ({
    id: provider.id,
    name: provider.id.charAt(0).toUpperCase() + provider.id.slice(1),
  }));
}

module.exports = { searchRides, listProviders };
