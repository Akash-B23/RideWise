const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validatePrediction, MAPE_THRESHOLD } = require('./predictionValidation');

test('uses ML values when both MAPEs are within the threshold', () => {
  const result = validatePrediction({
    fare: 200,
    eta: 10,
    predicted_fare: 210,
    predicted_eta: 11,
  });
  assert.equal(result.prediction_used_for_ranking, true);
  assert.equal(result.ranking_fare, 210);
  assert.ok(result.prediction_confidence > 0);
  assert.ok(result.fare_prediction_error <= MAPE_THRESHOLD);
});

test('falls back to simulated values when error exceeds the threshold', () => {
  const result = validatePrediction({
    fare: 200,
    eta: 10,
    predicted_fare: 400,
    predicted_eta: 11,
  });
  assert.equal(result.prediction_used_for_ranking, false);
  assert.equal(result.ranking_fare, 200);
  assert.equal(result.ranking_eta, 10);
});

test('missing predictions fall back to the reference quote', () => {
  const result = validatePrediction({
    fare: 150,
    eta: 8,
    predicted_fare: null,
    predicted_eta: null,
  });
  assert.equal(result.prediction_used_for_ranking, false);
  assert.equal(result.ranking_fare, 150);
});
