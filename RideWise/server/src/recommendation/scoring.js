const { getWeights } = require('./weights');

function normalizeLowerIsBetter(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);

  if (min === max) {
    return values.map(() => 1);
  }

  return values.map((value) => (max - value) / (max - min));
}

function normalizeHigherIsBetter(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);

  if (min === max) {
    return values.map(() => 1);
  }

  return values.map((value) => (value - min) / (max - min));
}

function normalizeAvailability(values) {
  return values.map((value) => (value ? 1 : 0));
}

/**
 * Score and rank rides by preference. Pure function — no DB or HTTP.
 *
 * @param {Array<{ provider?: string, fare: number, eta: number, rating: number, availability: boolean, vehicle_type?: string }>} rides
 * @param {'cheapest' | 'fastest' | 'balanced'} preference
 * @returns {Array<object>} Rides sorted by recommendation_score (desc), top ride has recommended: true
 */
function scoreRides(rides, preference) {
  if (!Array.isArray(rides) || rides.length === 0) {
    return [];
  }

  const weights = getWeights(preference);

  const fares = rides.map((ride) => ride.fare);
  const etas = rides.map((ride) => ride.eta);
  const ratings = rides.map((ride) => ride.rating);
  const availabilities = rides.map((ride) => ride.availability);

  const fareScores = normalizeLowerIsBetter(fares);
  const etaScores = normalizeLowerIsBetter(etas);
  const ratingScores = normalizeHigherIsBetter(ratings);
  const availabilityScores = normalizeAvailability(availabilities);

  const scoredRides = rides.map((ride, index) => {
    const recommendation_score =
      weights.fare * fareScores[index] +
      weights.eta * etaScores[index] +
      weights.availability * availabilityScores[index] +
      weights.rating * ratingScores[index];

    return {
      ...ride,
      recommendation_score: Number(recommendation_score.toFixed(4)),
      recommended: false,
    };
  });

  scoredRides.sort((a, b) => b.recommendation_score - a.recommendation_score);
  scoredRides[0].recommended = true;

  return scoredRides;
}

module.exports = { scoreRides };
