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
};

function getWeights(preference) {
  const weights = WEIGHT_PRESETS[preference];

  if (!weights) {
    throw new Error(
      `Unknown preference "${preference}". Expected cheapest, fastest, or balanced.`
    );
  }

  return weights;
}

module.exports = { WEIGHT_PRESETS, getWeights };
