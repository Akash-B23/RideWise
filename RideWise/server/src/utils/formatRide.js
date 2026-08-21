function formatRide(ride) {
  if (!ride) return null;

  return {
    id: ride.id,
    provider: ride.provider,
    fare: ride.fare,
    eta: ride.eta,
    rating: ride.rating,
    availability: ride.availability,
    vehicle_type: ride.vehicle_type,
    recommendation_score: ride.recommendation_score,
    predicted_fare: ride.predicted_fare ?? null,
    predicted_eta: ride.predicted_eta ?? null,
    surge: ride.surge ?? null,
    rank: ride.rank ?? null,
    ranking_fare: ride.ranking_fare ?? ride.fare,
    ranking_eta: ride.ranking_eta ?? ride.eta,
    fare_prediction_error: ride.fare_prediction_error ?? null,
    eta_prediction_error: ride.eta_prediction_error ?? null,
    prediction_confidence: ride.prediction_confidence ?? null,
    prediction_used_for_ranking: Boolean(ride.prediction_used_for_ranking),
    pareto_optimal: Boolean(ride.pareto_optimal),
    is_cheapest: Boolean(ride.is_cheapest),
    is_fastest: Boolean(ride.is_fastest),
    is_best_value: Boolean(ride.is_best_value),
    recommended: Boolean(ride.recommended || ride.is_recommended),
  };
}

function formatRideList(rides) {
  return (rides || []).map((ride) => formatRide(ride));
}

module.exports = { formatRide, formatRideList };
