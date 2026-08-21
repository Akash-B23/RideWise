const {
  findCheapest,
  findFastest,
  computeBestValueRide,
  rankingFare,
  rankingEta,
  sameRide,
} = require('./scoring');

function rupees(value) {
  return `₹${Math.round(Number(value) || 0)}`;
}

function minutes(value) {
  const n = Math.round(Number(value) || 0);
  return `${n} minute${n === 1 ? '' : 's'}`;
}

/**
 * Template explanations using only numbers present on the ranked result.
 */
function buildExplanation(recommendation, rides, preference, extras = {}) {
  if (!recommendation || !Array.isArray(rides) || rides.length === 0) {
    return [];
  }

  const cheapest = findCheapest(rides);
  const fastest = findFastest(rides);
  const bestValue = computeBestValueRide(rides);
  const reasons = [];

  const recFare = rankingFare(recommendation);
  const recEta = rankingEta(recommendation);

  if (cheapest && sameRide(recommendation, cheapest)) {
    reasons.push(`Recommended because it has the lowest fare among available rides (${rupees(recFare)}).`);
  } else if (cheapest) {
    const fareDiff = recFare - rankingFare(cheapest);
    const etaSaved = rankingEta(cheapest) - recEta;
    if (fareDiff > 0 && etaSaved > 0) {
      reasons.push(
        `Recommended because it is ${rupees(fareDiff)} more expensive than the cheapest option but saves ${minutes(etaSaved)}.`
      );
    } else if (fareDiff > 0) {
      reasons.push(
        `Recommended because it is ${rupees(fareDiff)} more than the cheapest option (${rupees(rankingFare(cheapest))}).`
      );
    }
  }

  if (fastest && sameRide(recommendation, fastest)) {
    reasons.push('Recommended because it has the lowest ETA among available rides.');
  } else if (fastest) {
    const etaDiff = recEta - rankingEta(fastest);
    const fareSaved = rankingFare(fastest) - recFare;
    if (etaDiff > 0 && fareSaved > 0) {
      reasons.push(
        `Recommended because it is ${rupees(fareSaved)} cheaper than the fastest option with only a ${minutes(etaDiff)} increase in ETA.`
      );
    } else if (etaDiff > 0) {
      const nextBest = rides.find(
        (ride) => !sameRide(ride, recommendation) && ride.availability
      );
      if (nextBest) {
        const nextFareDiff = rankingFare(nextBest) - recFare;
        const nextEtaDiff = recEta - rankingEta(nextBest);
        if (nextFareDiff > 0 && nextEtaDiff <= 0) {
          reasons.push(
            `Recommended because it is ${rupees(nextFareDiff)} cheaper than the next-best option with only a ${minutes(Math.abs(nextEtaDiff))} increase in ETA.`
          );
        }
      }
    }
  }

  if (bestValue && sameRide(recommendation, bestValue.ride)) {
    if (bestValue.extra_rupees > 0 && bestValue.minutes_saved > 0) {
      reasons.push(
        `Recommended because it provides the best balance between fare and ETA (${rupees(bestValue.extra_rupees)} extra saves ${minutes(bestValue.minutes_saved)}, about ${rupees(bestValue.rupees_per_minute)} per minute).`
      );
    } else {
      reasons.push('Recommended because it provides the best balance between fare and ETA.');
    }
  }

  if (preference === 'cheapest') {
    reasons.push('Best match for your "cheapest" preference.');
  } else if (preference === 'fastest') {
    reasons.push('Best match for your "fastest" preference.');
  } else if (preference === 'best_value') {
    reasons.push('Best match for your "best value" preference.');
  } else {
    reasons.push('Best match for your "balanced" preference.');
  }

  if (extras.personalized && extras.personalizationReason) {
    reasons.push(extras.personalizationReason);
  }

  if (recommendation.prediction_used_for_ranking) {
    reasons.push('Ranking used validated ML fare and ETA predictions for this ride.');
  } else {
    reasons.push('Ranking used simulated reference fare and ETA for this ride (ML unavailable or above the error threshold).');
  }

  return reasons.filter(Boolean);
}

module.exports = { buildExplanation };
