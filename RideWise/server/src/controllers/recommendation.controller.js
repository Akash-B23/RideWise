const rideSearchModel = require('../models/rideSearch.model');
const rideResultModel = require('../models/rideResult.model');

function formatRide(ride, recommended = false) {
  const fare =
    ride.predicted_fare !== null && ride.predicted_fare !== undefined
      ? ride.predicted_fare
      : ride.fare;
  const eta =
    ride.predicted_eta !== null && ride.predicted_eta !== undefined
      ? ride.predicted_eta
      : ride.eta;

  return {
    id: ride.id,
    provider: ride.provider,
    fare,
    eta,
    rating: ride.rating,
    availability: ride.availability,
    vehicle_type: ride.vehicle_type,
    recommendation_score: ride.recommendation_score,
    predicted_fare: ride.predicted_fare ?? null,
    predicted_eta: ride.predicted_eta ?? null,
    recommended,
  };
}

function buildExplanation(recommendation, rides, preference) {
  if (!recommendation || rides.length === 0) {
    return [];
  }

  const cheapest = rides.reduce((best, ride) => (ride.fare < best.fare ? ride : best), rides[0]);
  const fastest = rides.reduce((best, ride) => (ride.eta < best.eta ? ride : best), rides[0]);
  const isSameRide = (a, b) =>
    a.provider === b.provider && a.vehicle_type === b.vehicle_type;

  const reasons = [];

  if (isSameRide(recommendation, cheapest)) {
    reasons.push('Lowest fare among all available options');
  } else {
    const fareDiff = recommendation.fare - cheapest.fare;
    reasons.push(`Only ₹${fareDiff.toFixed(0)} more than the cheapest option`);
  }

  if (isSameRide(recommendation, fastest)) {
    reasons.push('Shortest estimated arrival time');
  } else {
    const etaSaved = fastest.eta - recommendation.eta;
    if (etaSaved > 0) {
      reasons.push(`Saves ${etaSaved} minute${etaSaved === 1 ? '' : 's'} compared to the fastest alternative`);
    }
  }

  if (recommendation.rating >= 4.5) {
    reasons.push('High provider rating');
  }

  reasons.push(`Best match for your "${preference}" preference`);

  return reasons;
}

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

  const results = await rideResultModel.findBySearchId(searchId);

  const rides = results.map((ride, index) => formatRide(ride, index === 0));
  const recommendation = rides[0] || null;
  const explanation = buildExplanation(recommendation, rides, search.preference);

  res.json({
    data: {
      search_id: search.id,
      pickup: search.pickup,
      destination: search.destination,
      preference: search.preference,
      created_at: search.created_at,
      rides,
      recommendation,
      explanation,
    },
  });
}

module.exports = { getBySearchId };
