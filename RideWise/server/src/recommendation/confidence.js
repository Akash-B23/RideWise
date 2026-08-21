const SCORE_GAP_CLOSE = 0.03;
const SCORE_GAP_CLEAR = 0.12;

/**
 * Transparent recommendation confidence from score gap, ML reliability, and availability.
 * Does not invent percentages disconnected from metrics.
 */
function buildRecommendationConfidence(rides) {
  const ranked = [...(rides || [])].sort(
    (a, b) => Number(b.recommendation_score) - Number(a.recommendation_score)
  );
  const top = ranked[0];
  const second = ranked[1];

  if (!top) {
    return {
      label: 'No recommendation',
      detail: 'No rides were available to rank.',
      score_gap: 0,
      ml_share: 0,
    };
  }

  const score_gap = second
    ? Number((Number(top.recommendation_score) - Number(second.recommendation_score)).toFixed(4))
    : 1;

  const withMl = ranked.filter((ride) => ride.prediction_used_for_ranking).length;
  const ml_share = ranked.length ? withMl / ranked.length : 0;
  const availableCount = ranked.filter((ride) => ride.availability).length;
  const availability_share = ranked.length ? availableCount / ranked.length : 0;

  let label;
  let detail;

  if (score_gap < SCORE_GAP_CLOSE && second) {
    label = 'Close recommendation';
    detail = 'Close recommendation — the top options have similar scores.';
  } else if (score_gap >= SCORE_GAP_CLEAR && availability_share >= 0.5) {
    label = 'High-confidence recommendation';
    detail = 'High-confidence recommendation — one option clearly leads on the selected preference.';
  } else {
    label = 'Moderate-confidence recommendation';
    detail =
      'Moderate-confidence recommendation — the lead is modest or some options are unavailable.';
  }

  if (ml_share === 0) {
    detail += ' Ranking used simulated reference fares because ML predictions were missing or unreliable.';
  } else if (ml_share < 1) {
    detail += ' Some rides used ML predictions; others fell back to simulated quotes.';
  }

  return {
    label,
    detail: detail.trim(),
    score_gap,
    ml_share: Number(ml_share.toFixed(3)),
    availability_share: Number(availability_share.toFixed(3)),
  };
}

module.exports = { buildRecommendationConfidence, SCORE_GAP_CLOSE, SCORE_GAP_CLEAR };
