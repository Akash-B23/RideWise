const { getWeights, normalizeWeightVector } = require('./weights');

function normalizeLowerIsBetter(values) {
  const finite = values.filter((value) => Number.isFinite(value));
  if (finite.length === 0) {
    return values.map(() => 0);
  }

  const min = Math.min(...finite);
  const max = Math.max(...finite);

  if (min === max) {
    return values.map((value) => (Number.isFinite(value) ? 1 : 0));
  }

  return values.map((value) =>
    Number.isFinite(value) ? (max - value) / (max - min) : 0
  );
}

function normalizeHigherIsBetter(values) {
  const finite = values.filter((value) => Number.isFinite(value));
  if (finite.length === 0) {
    return values.map(() => 0);
  }

  const min = Math.min(...finite);
  const max = Math.max(...finite);

  if (min === max) {
    return values.map((value) => (Number.isFinite(value) ? 1 : 0));
  }

  return values.map((value) =>
    Number.isFinite(value) ? (value - min) / (max - min) : 0
  );
}

function normalizeAvailability(values) {
  return values.map((value) => (value ? 1 : 0));
}

function rankingFare(ride) {
  const value = Number(ride.ranking_fare ?? ride.fare);
  return Number.isFinite(value) && value > 0 ? value : Number.POSITIVE_INFINITY;
}

function rankingEta(ride) {
  const value = Number(ride.ranking_eta ?? ride.eta);
  return Number.isFinite(value) && value > 0 ? value : Number.POSITIVE_INFINITY;
}

function compareScored(a, b) {
  if (b.recommendation_score !== a.recommendation_score) {
    return b.recommendation_score - a.recommendation_score;
  }
  if (rankingFare(a) !== rankingFare(b)) {
    return rankingFare(a) - rankingFare(b);
  }
  if (rankingEta(a) !== rankingEta(b)) {
    return rankingEta(a) - rankingEta(b);
  }
  return String(a.provider || '').localeCompare(String(b.provider || ''));
}

/**
 * Score and rank rides by preference. Pure function — no DB or HTTP.
 *
 * @param {Array<object>} rides
 * @param {'cheapest' | 'fastest' | 'balanced' | 'best_value'} preference
 * @param {{ weights?: { fare: number, eta: number, rating: number, availability: number } }} [options]
 */
function scoreRides(rides, preference, options = {}) {
  if (!Array.isArray(rides) || rides.length === 0) {
    return [];
  }

  const weights = normalizeWeightVector(options.weights || getWeights(preference));

  const fares = rides.map((ride) => rankingFare(ride));
  const etas = rides.map((ride) => rankingEta(ride));
  const ratings = rides.map((ride) => {
    const rating = Number(ride.rating);
    return Number.isFinite(rating) ? rating : 0;
  });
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
      ranking_fare: Number.isFinite(fares[index]) && fares[index] !== Number.POSITIVE_INFINITY
        ? fares[index]
        : ride.fare,
      ranking_eta: Number.isFinite(etas[index]) && etas[index] !== Number.POSITIVE_INFINITY
        ? etas[index]
        : ride.eta,
      fare_score: Number(fareScores[index].toFixed(4)),
      eta_score: Number(etaScores[index].toFixed(4)),
      rating_score: Number(ratingScores[index].toFixed(4)),
      availability_score_norm: Number(availabilityScores[index].toFixed(4)),
      recommendation_score: Number(recommendation_score.toFixed(4)),
      recommended: false,
    };
  });

  scoredRides.sort(compareScored);
  scoredRides[0].recommended = true;
  scoredRides.forEach((ride, index) => {
    ride.rank = index + 1;
  });

  return scoredRides;
}

function availableRides(rides) {
  return (rides || []).filter((ride) => ride.availability);
}

function findCheapest(rides) {
  const pool = availableRides(rides);
  if (pool.length === 0) return null;
  return pool.reduce((best, ride) =>
    rankingFare(ride) < rankingFare(best) ? ride : best
  );
}

function findFastest(rides) {
  const pool = availableRides(rides);
  if (pool.length === 0) return null;
  return pool.reduce((best, ride) =>
    rankingEta(ride) < rankingEta(best) ? ride : best
  );
}

/**
 * Equal fare/ETA trade-off among available rides.
 * Records extra rupees and minutes saved vs the cheapest available option.
 */
function computeBestValueRide(rides) {
  const pool = availableRides(rides);
  if (pool.length === 0) {
    return null;
  }

  const fares = pool.map(rankingFare);
  const etas = pool.map(rankingEta);
  const fareScores = normalizeLowerIsBetter(fares);
  const etaScores = normalizeLowerIsBetter(etas);

  let bestIndex = 0;
  let bestScore = -1;
  let bestProduct = Number.POSITIVE_INFINITY;
  pool.forEach((_, index) => {
    const valueScore = 0.5 * fareScores[index] + 0.5 * etaScores[index];
    const product = fares[index] * etas[index];
    if (
      valueScore > bestScore + 1e-9 ||
      (Math.abs(valueScore - bestScore) <= 1e-9 && product < bestProduct)
    ) {
      bestScore = valueScore;
      bestProduct = product;
      bestIndex = index;
    }
  });

  const ride = pool[bestIndex];
  const cheapest = findCheapest(pool);
  const extra_rupees = cheapest
    ? Number((rankingFare(ride) - rankingFare(cheapest)).toFixed(2))
    : 0;
  const minutes_saved = cheapest
    ? rankingEta(cheapest) - rankingEta(ride)
    : 0;
  const rupees_per_minute =
    minutes_saved > 0 && extra_rupees > 0
      ? Number((extra_rupees / minutes_saved).toFixed(2))
      : 0;

  return {
    ride,
    value_score: Number(bestScore.toFixed(4)),
    extra_rupees,
    minutes_saved,
    rupees_per_minute,
  };
}

function annotateRideRoles(rides) {
  const cheapest = findCheapest(rides);
  const fastest = findFastest(rides);
  const bestValue = computeBestValueRide(rides);

  return rides.map((ride) => ({
    ...ride,
    is_cheapest: Boolean(cheapest && sameRide(ride, cheapest)),
    is_fastest: Boolean(fastest && sameRide(ride, fastest)),
    is_best_value: Boolean(bestValue && sameRide(ride, bestValue.ride)),
    best_value_meta: bestValue && sameRide(ride, bestValue.ride)
      ? {
          extra_rupees: bestValue.extra_rupees,
          minutes_saved: bestValue.minutes_saved,
          rupees_per_minute: bestValue.rupees_per_minute,
        }
      : null,
  }));
}

function sameRide(a, b) {
  if (!a || !b) return false;
  if (a.id && b.id) return a.id === b.id;
  return a.provider === b.provider && a.vehicle_type === b.vehicle_type;
}

module.exports = {
  scoreRides,
  normalizeLowerIsBetter,
  normalizeHigherIsBetter,
  rankingFare,
  rankingEta,
  findCheapest,
  findFastest,
  computeBestValueRide,
  annotateRideRoles,
  sameRide,
};
