/**
 * Compare ML predictions to simulated reference quotes.
 * Confidence is 1 - max(MAPE)/threshold, clamped to [0, 1].
 */
const MAPE_THRESHOLD = 0.25;

function mape(predicted, reference) {
  const pred = Number(predicted);
  const ref = Number(reference);
  if (!Number.isFinite(pred) || !Number.isFinite(ref) || ref <= 0 || pred <= 0) {
    return null;
  }
  return Math.abs(pred - ref) / ref;
}

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function validatePrediction(ride) {
  const referenceFare = Number(ride.fare);
  const referenceEta = Number(ride.eta);
  const predictedFare = ride.predicted_fare == null ? null : Number(ride.predicted_fare);
  const predictedEta = ride.predicted_eta == null ? null : Number(ride.predicted_eta);

  const fare_prediction_error = mape(predictedFare, referenceFare);
  const eta_prediction_error = mape(predictedEta, referenceEta);

  const maxError = Math.max(
    fare_prediction_error ?? Number.POSITIVE_INFINITY,
    eta_prediction_error ?? Number.POSITIVE_INFINITY
  );

  const reliable =
    fare_prediction_error != null &&
    eta_prediction_error != null &&
    fare_prediction_error <= MAPE_THRESHOLD &&
    eta_prediction_error <= MAPE_THRESHOLD;

  const prediction_confidence =
    fare_prediction_error == null || eta_prediction_error == null
      ? null
      : Number(clamp01(1 - maxError / MAPE_THRESHOLD).toFixed(4));

  const ranking_fare = reliable ? predictedFare : referenceFare;
  const ranking_eta = reliable ? predictedEta : referenceEta;

  return {
    ...ride,
    fare_prediction_error:
      fare_prediction_error == null ? null : Number(fare_prediction_error.toFixed(4)),
    eta_prediction_error:
      eta_prediction_error == null ? null : Number(eta_prediction_error.toFixed(4)),
    prediction_confidence,
    prediction_used_for_ranking: Boolean(reliable),
    ranking_fare: Number.isFinite(ranking_fare) ? ranking_fare : referenceFare,
    ranking_eta: Number.isFinite(ranking_eta) ? Math.round(ranking_eta) : referenceEta,
  };
}

module.exports = { validatePrediction, mape, MAPE_THRESHOLD };
