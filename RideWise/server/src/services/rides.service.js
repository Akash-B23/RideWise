const uberService = require('./providers/uber.service');
const olaService = require('./providers/ola.service');
const rapidoService = require('./providers/rapido.service');
const { scoreRides } = require('../recommendation/scoring');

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

  return scoreRides(rides, preference);
}

function listProviders() {
  return PROVIDERS.map((provider) => ({
    id: provider.id,
    name: provider.id.charAt(0).toUpperCase() + provider.id.slice(1),
  }));
}

module.exports = { searchRides, listProviders };
