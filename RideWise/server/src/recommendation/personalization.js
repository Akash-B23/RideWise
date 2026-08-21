const { getWeights, normalizeWeightVector } = require('./weights');

const MAX_BLEND = 0.3;
const SAMPLE_FOR_FULL_BLEND = 10;

/**
 * Infer cost vs time sensitivity from past recommended rides.
 * @param {Array<{ recommended: { fare: number, eta: number, provider: string }, cheapestFare: number, fastestEta: number }>} history
 */
function inferLearnedWeights(history) {
  const rows = Array.isArray(history) ? history : [];
  if (rows.length === 0) {
    return { weights: getWeights('balanced'), n: 0, providerPreference: null };
  }

  let costVotes = 0;
  let timeVotes = 0;
  const providerCounts = {};

  rows.forEach((row) => {
    const rec = row.recommended || {};
    const cheapest = Number(row.cheapestFare);
    const fastest = Number(row.fastestEta);
    const fare = Number(rec.fare);
    const eta = Number(rec.eta);

    if (Number.isFinite(fare) && Number.isFinite(cheapest) && cheapest > 0) {
      if (fare / cheapest <= 1.08) costVotes += 1;
    }
    if (Number.isFinite(eta) && Number.isFinite(fastest) && fastest > 0) {
      if (eta / fastest <= 1.08) timeVotes += 1;
    }
    if (rec.provider) {
      providerCounts[rec.provider] = (providerCounts[rec.provider] || 0) + 1;
    }
  });

  const learned = getWeights('balanced');
  const totalVotes = costVotes + timeVotes;
  if (totalVotes > 0) {
    learned.fare = 0.25 + 0.4 * (costVotes / totalVotes);
    learned.eta = 0.25 + 0.4 * (timeVotes / totalVotes);
    learned.rating = 0.15;
    learned.availability = 0.15;
  }

  const providerPreference = Object.entries(providerCounts).sort(
    (a, b) => b[1] - a[1]
  )[0]?.[0] || null;

  return {
    weights: normalizeWeightVector(learned),
    n: rows.length,
    costVotes,
    timeVotes,
    providerPreference,
  };
}

/**
 * Blend preset weights with learned weights. User preference remains the base.
 */
function blendWeights(preference, history) {
  const preset = getWeights(preference);
  const learned = inferLearnedWeights(history);
  const alpha = Math.min(learned.n / SAMPLE_FOR_FULL_BLEND, MAX_BLEND);

  if (learned.n < 2 || alpha <= 0) {
    return {
      weights: preset,
      personalized: false,
      alpha: 0,
      reason: 'Using your selected preference with default weights.',
      providerPreference: learned.providerPreference,
    };
  }

  const weights = normalizeWeightVector({
    fare: (1 - alpha) * preset.fare + alpha * learned.weights.fare,
    eta: (1 - alpha) * preset.eta + alpha * learned.weights.eta,
    rating: (1 - alpha) * preset.rating + alpha * learned.weights.rating,
    availability:
      (1 - alpha) * preset.availability + alpha * learned.weights.availability,
  });

  const tilt =
    learned.costVotes >= learned.timeVotes
      ? 'past searches leaned toward lower fares'
      : 'past searches leaned toward shorter ETAs';

  return {
    weights,
    personalized: true,
    alpha: Number(alpha.toFixed(3)),
    reason: `Personalized from ${learned.n} past searches (${tilt}). Your "${preference}" preference still leads.`,
    providerPreference: learned.providerPreference,
  };
}

module.exports = { inferLearnedWeights, blendWeights };
