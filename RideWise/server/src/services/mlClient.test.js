process.env.PORT = process.env.PORT || '5000';
process.env.DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://localhost:5432/ridewise';
process.env.ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

const { test, mock } = require('node:test');
const assert = require('node:assert/strict');

test('returns a prediction payload on success', async () => {
  mock.method(global, 'fetch', async () => ({
    ok: true,
    json: async () => ({ predicted_fare: 188.4, predicted_eta: 9 }),
  }));
  const { predictFareEta } = require('./mlClient');
  const result = await predictFareEta({
    provider: 'uber',
    pickup_zone: 'anna_nagar',
    drop_zone: 't_nagar',
    distance_km: 6,
    hour_of_day: 10,
    day_of_week: 'Mon',
    vehicle_type: 'Go',
    duration_min: 18,
  });
  assert.equal(result.predicted_fare, 188.4);
  assert.equal(result.predicted_eta, 9);
  mock.restoreAll();
});

test('returns null when fetch fails', async () => {
  mock.method(global, 'fetch', async () => {
    throw new Error('timeout');
  });
  delete require.cache[require.resolve('./mlClient')];
  const { predictFareEta } = require('./mlClient');
  const result = await predictFareEta({
    provider: 'uber',
    pickup_zone: 'anna_nagar',
    drop_zone: 't_nagar',
    distance_km: 6,
    hour_of_day: 10,
    day_of_week: 'Mon',
  });
  assert.equal(result, null);
  mock.restoreAll();
});

test('returns null for invalid numeric payloads', async () => {
  mock.method(global, 'fetch', async () => ({
    ok: true,
    json: async () => ({ predicted_fare: 'nope', predicted_eta: 4 }),
  }));
  delete require.cache[require.resolve('./mlClient')];
  const { predictFareEta } = require('./mlClient');
  const result = await predictFareEta({
    provider: 'ola',
    pickup_zone: 'adyar',
    drop_zone: 'omr',
    distance_km: 9,
    hour_of_day: 18,
    day_of_week: 'Fri',
  });
  assert.equal(result, null);
  mock.restoreAll();
});
