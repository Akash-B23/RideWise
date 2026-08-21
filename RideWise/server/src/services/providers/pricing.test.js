const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildQuotes, calcMarketFare, calcSurge } = require('./pricing');
const { PROVIDER_PRICING } = require('./pricing.config');

const offPeak = {
  distanceKm: 8,
  durationMin: 20,
  demand: 0.4,
  is_peak: false,
  is_weekend: false,
  is_night: false,
  fare_multiplier: 1,
  eta_multiplier: 1,
  availability_score: 0.8,
};

const peak = {
  ...offPeak,
  demand: 0.85,
  is_peak: true,
  fare_multiplier: 1.16,
  eta_multiplier: 1.2,
  availability_score: 0.45,
};

test('the same inputs produce identical quotes', () => {
  const catalog = [{ vehicle_type: 'Go', rating: 4.7 }];
  const a = buildQuotes('uber', catalog, offPeak);
  const b = buildQuotes('uber', catalog, offPeak);
  assert.deepEqual(a, b);
});

test('fare uses base + per-km + per-min with min fare floor', () => {
  const fare = calcMarketFare(2, 5, { base: 45, perKm: 14, perMin: 1.4 }, { surge: 1, minFare: 40 });
  assert.equal(fare, 45 + 2 * 14 + 5 * 1.4);
});

test('peak hours raise surge versus off-peak', () => {
  const cfg = PROVIDER_PRICING.uber;
  assert.ok(calcSurge(cfg, peak) > calcSurge(cfg, offPeak));
});

test('premier costs more than go on the same route', () => {
  const quotes = buildQuotes(
    'uber',
    [
      { vehicle_type: 'Go', rating: 4.7 },
      { vehicle_type: 'Premier', rating: 4.8 },
    ],
    offPeak
  );
  const go = quotes.find((ride) => ride.vehicle_type === 'Go');
  const premier = quotes.find((ride) => ride.vehicle_type === 'Premier');
  assert.ok(premier.fare > go.fare);
});

test('zone fare multiplier increases the quote', () => {
  const catalog = [{ vehicle_type: 'Go', rating: 4.7 }];
  const base = buildQuotes('uber', catalog, offPeak)[0].fare;
  const boosted = buildQuotes('uber', catalog, { ...offPeak, fare_multiplier: 1.2 })[0].fare;
  assert.ok(boosted > base);
});
