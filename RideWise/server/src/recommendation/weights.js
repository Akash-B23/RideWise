const WEIGHT_PRESETS = {
  cheapest: {
    fare: 0.6,
    eta: 0.2,
    rating: 0.1,
    availability: 0.1,
  },
  fastest: {
    fare: 0.2,
    eta: 0.6,
    rating: 0.1,
    availability: 0.1,
  },
  balanced: {
    fare: 0.35,
    eta: 0.35,
    rating: 0.15,
    availability: 0.15,
  },
  best_value: {
    fare: 0.45,
    eta: 0.45,
    rating: 0.05,
    availability: 0.05,
  },
};

function getWeights(preference) {
  const weights = WEIGHT_PRESETS[preference];

  if (!weights) {
    throw new Error(
      `Unknown preference "${preference}". Expected cheapest, fastest, balanced, or best_value.`
    );
  }

  return { ...weights };
}

function normalizeWeightVector(weights) {
  const total =
    Number(weights.fare) +
    Number(weights.eta) +
    Number(weights.rating) +
    Number(weights.availability);

  if (!Number.isFinite(total) || total <= 0) {
    return getWeights('balanced');
  }

  return {
    fare: weights.fare / total,
    eta: weights.eta / total,
    rating: weights.rating / total,
    availability: weights.availability / total,
  };
}

module.exports = { WEIGHT_PRESETS, getWeights, normalizeWeightVector };
