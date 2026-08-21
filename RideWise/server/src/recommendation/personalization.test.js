const { test } = require('node:test');
const assert = require('node:assert/strict');
const { blendWeights, inferLearnedWeights } = require('./personalization');

test('too little history keeps preset weights', () => {
  const result = blendWeights('cheapest', []);
  assert.equal(result.personalized, false);
  assert.equal(result.weights.fare, 0.6);
});

test('cost-sensitive history increases fare weight vs balanced', () => {
  const history = Array.from({ length: 8 }, () => ({
    recommended: { fare: 100, eta: 20, provider: 'ola' },
    cheapestFare: 100,
    fastestEta: 8,
  }));
  const learned = inferLearnedWeights(history);
  assert.ok(learned.weights.fare > learned.weights.eta);
  const blended = blendWeights('balanced', history);
  assert.equal(blended.personalized, true);
  assert.ok(blended.weights.fare > 0.35);
});
