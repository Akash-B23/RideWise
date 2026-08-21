const rideSearchModel = require('../models/rideSearch.model');
const rideResultModel = require('../models/rideResult.model');
const ridesService = require('../services/rides.service');
const { formatRide, formatRideList } = require('../utils/formatRide');
const { buildExplanation } = require('../recommendation/explanations');
const { buildRecommendationConfidence } = require('../recommendation/confidence');
const { estimateFareTrend } = require('../services/fareTrend');
const { tagPareto } = require('../recommendation/pareto');

async function getBySearchId(req, res) {
  const searchId = Number(req.params.id);

  if (!Number.isInteger(searchId) || searchId <= 0) {
    return res.status(400).json({
      error: {
        message: 'id must be a positive integer',
        code: 'VALIDATION_ERROR',
      },
    });
  }

  const search = await rideSearchModel.findById(searchId);

  if (!search) {
    return res.status(404).json({
      error: {
        message: 'Search not found',
        code: 'NOT_FOUND',
      },
    });
  }

  const results = tagPareto(await rideResultModel.findBySearchId(searchId));
  const rides = formatRideList(results);
  const recommendation =
    rides.find((ride) => ride.recommended) ||
    rides.find((ride) => ride.id === search.recommended_result_id) ||
    rides[0] ||
    null;

  const explanation = buildExplanation(recommendation, rides, search.preference);
  const recommendation_confidence = buildRecommendationConfidence(rides);
  const alternatives = ridesService.pickAlternatives(rides);
  const route = {
    pickup_zone: search.pickup_zone,
    drop_zone: search.drop_zone,
    distance_km: search.distance_km,
    duration_min: search.duration_min,
    hour_of_day: search.hour_of_day,
    day_of_week: search.day_of_week,
    is_peak: search.is_peak,
    is_weekend: search.is_weekend,
  };
  const fare_trend = recommendation ? estimateFareTrend(recommendation, route) : null;

  res.json({
    data: {
      search_id: search.id,
      pickup: search.pickup,
      destination: search.destination,
      preference: search.preference,
      created_at: search.created_at,
      pickup_zone: search.pickup_zone,
      drop_zone: search.drop_zone,
      distance_km: search.distance_km,
      duration_min: search.duration_min,
      pickup_coords: search.pickup_coords,
      destination_coords: search.destination_coords,
      is_peak: search.is_peak,
      is_weekend: search.is_weekend,
      demand: search.demand,
      traffic: search.traffic,
      rides,
      recommendation,
      explanation,
      recommendation_confidence,
      fare_trend,
      book_vs_wait: fare_trend ? fare_trend.book_vs_wait : null,
      alternatives: {
        cheapest: formatRide(alternatives.cheapest),
        fastest: formatRide(alternatives.fastest),
        best_value: formatRide(alternatives.best_value),
      },
      pareto: formatRideList(rides.filter((ride) => ride.pareto_optimal)),
    },
  });
}

module.exports = { getBySearchId };
