const uberService = require('./providers/uber.service');
const olaService = require('./providers/ola.service');
const rapidoService = require('./providers/rapido.service');
const { scoreRides, annotateRideRoles, findCheapest, findFastest, computeBestValueRide, sameRide } = require('../recommendation/scoring');
const { tagPareto, paretoRides } = require('../recommendation/pareto');
const { blendWeights } = require('../recommendation/personalization');
const { buildExplanation } = require('../recommendation/explanations');
const { buildRecommendationConfidence } = require('../recommendation/confidence');
const { resolveTripRoute } = require('./geolocation.service');
const { predictFareEta } = require('./mlClient');
const { validatePrediction } = require('./predictionValidation');
const { estimateFareTrend } = require('./fareTrend');
const rideSearchModel = require('../models/rideSearch.model');
const rideResultModel = require('../models/rideResult.model');

const PROVIDERS = [
  { id: 'uber', getRides: uberService.getRides },
  { id: 'ola', getRides: olaService.getRides },
  { id: 'rapido', getRides: rapidoService.getRides },
];

function fetchProviderRides(provider, pickup, destination, context) {
  return provider.getRides(pickup, destination, context).map((ride) => ({
    ...ride,
    provider: provider.id,
  }));
}

function routeDistance(route) {
  return route.distance_km ?? route.distanceKm;
}

function routeDuration(route) {
  return route.duration_min ?? route.durationMin ?? 0;
}

async function attachPredictions(rides, route) {
  const settled = await Promise.allSettled(
    rides.map((ride) =>
      predictFareEta({
        provider: ride.provider,
        vehicle_type: ride.vehicle_type,
        pickup_zone: route.pickup_zone,
        drop_zone: route.drop_zone,
        distance_km: routeDistance(route),
        duration_min: routeDuration(route),
        hour_of_day: route.hour_of_day,
        day_of_week: route.day_of_week,
        is_weekend: route.is_weekend,
        is_peak: route.is_peak,
        demand: route.demand,
        traffic: route.traffic,
      })
    )
  );

  return rides.map((ride, index) => {
    const result = settled[index];
    const prediction =
      result.status === 'fulfilled' && result.value ? result.value : null;

    return {
      ...ride,
      predicted_fare: prediction ? prediction.predicted_fare : null,
      predicted_eta: prediction ? prediction.predicted_eta : null,
    };
  });
}

async function loadPersonalizationHistory(userId) {
  if (!userId) return [];

  try {
    const searches = await rideSearchModel.findAll({ userId });
    const recent = searches.slice(0, 20);
    const ids = recent.map((search) => search.id);
    const results = await rideResultModel.findBySearchIds(ids);
    const bySearch = results.reduce((map, row) => {
      if (!map[row.search_id]) map[row.search_id] = [];
      map[row.search_id].push(row);
      return map;
    }, {});

    return recent
      .map((search) => {
        const rides = bySearch[search.id] || [];
        if (rides.length === 0) return null;
        const recommended =
          rides.find((ride) => ride.is_recommended) ||
          rides.find((ride) => ride.recommended) ||
          rides[0];
        const cheapestFare = Math.min(...rides.map((ride) => Number(ride.ranking_fare ?? ride.fare)));
        const fastestEta = Math.min(...rides.map((ride) => Number(ride.ranking_eta ?? ride.eta)));
        return {
          recommended: {
            fare: Number(recommended.ranking_fare ?? recommended.fare),
            eta: Number(recommended.ranking_eta ?? recommended.eta),
            provider: recommended.provider,
          },
          cheapestFare,
          fastestEta,
          preference: search.preference,
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

function pickAlternatives(rides) {
  const cheapest = findCheapest(rides);
  const fastest = findFastest(rides);
  const bestValue = computeBestValueRide(rides);
  return {
    cheapest: cheapest || null,
    fastest: fastest || null,
    best_value: bestValue ? bestValue.ride : null,
  };
}

async function searchRides(pickup, destination, preference, { userId } = {}) {
  const route = await resolveTripRoute(pickup, destination);
  const context = {
    ...route,
    distanceKm: routeDistance(route),
    durationMin: routeDuration(route),
  };

  const settled = await Promise.allSettled(
    PROVIDERS.map((provider) =>
      Promise.resolve().then(() =>
        fetchProviderRides(provider, pickup, destination, context)
      )
    )
  );

  const rides = settled
    .filter((result) => result.status === 'fulfilled')
    .flatMap((result) => result.value)
    .filter((ride) => Number.isFinite(Number(ride.fare)) && Number.isFinite(Number(ride.eta)));

  if (rides.length === 0) {
    const error = new Error('All ride providers failed to return results');
    error.status = 502;
    error.code = 'PROVIDER_FAILURE';
    throw error;
  }

  const withPredictions = await attachPredictions(rides, context);
  const validated = withPredictions.map(validatePrediction);

  const history = await loadPersonalizationHistory(userId);
  const personalization = blendWeights(preference, history);

  const scored = scoreRides(validated, preference, { weights: personalization.weights });
  const withPareto = tagPareto(scored);
  const annotated = annotateRideRoles(withPareto);

  const recommendation = annotated.find((ride) => ride.recommended) || annotated[0];
  const explanation = buildExplanation(recommendation, annotated, preference, {
    personalized: personalization.personalized,
    personalizationReason: personalization.reason,
  });
  const recommendation_confidence = buildRecommendationConfidence(annotated);
  const fare_trend = estimateFareTrend(recommendation, context);
  const alternatives = pickAlternatives(annotated);

  return {
    rides: annotated,
    route: context,
    recommendation,
    explanation,
    recommendation_confidence,
    fare_trend,
    book_vs_wait: fare_trend ? fare_trend.book_vs_wait : null,
    alternatives,
    pareto: paretoRides(annotated),
    personalization: {
      applied: personalization.personalized,
      reason: personalization.reason,
      alpha: personalization.alpha,
    },
  };
}

function listProviders() {
  return PROVIDERS.map((provider) => ({
    id: provider.id,
    name: provider.id.charAt(0).toUpperCase() + provider.id.slice(1),
  }));
}

function summarizeSearch(result) {
  const recommendation = result.rides.find((ride) => ride.recommended) || result.recommendation;
  return {
    recommendation,
    alternatives: result.alternatives,
    pareto: result.pareto,
    explanation: result.explanation,
    recommendation_confidence: result.recommendation_confidence,
    fare_trend: result.fare_trend,
    book_vs_wait: result.book_vs_wait,
    personalization: result.personalization,
  };
}

module.exports = {
  searchRides,
  listProviders,
  summarizeSearch,
  pickAlternatives,
  sameRide,
};
