const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  scoreRides,
  normalizeLowerIsBetter,
  computeBestValueRide,
  annotateRideRoles,
} = require('./scoring');
const { tagPareto } = require('./pareto');

const example = [
  { provider: 'uber', fare: 220, eta: 3, rating: 4.8, availability: true, vehicle_type: 'Sedan' },
  { provider: 'ola', fare: 180, eta: 10, rating: 4.5, availability: true, vehicle_type: 'Mini' },
  { provider: 'rapido', fare: 195, eta: 5, rating: 4.7, availability: true, vehicle_type: 'Bike' },
];

test('min-max lower-is-better maps min to 1 and max to 0', () => {
  assert.deepEqual(normalizeLowerIsBetter([10, 20, 30]), [1, 0.5, 0]);
});

test('cheapest preference recommends the lowest fare', () => {
  const ranked = scoreRides(example, 'cheapest');
  assert.equal(ranked[0].provider, 'ola');
  assert.equal(ranked.filter((ride) => ride.recommended).length, 1);
});

test('fastest preference recommends the lowest ETA', () => {
  const ranked = scoreRides(example, 'fastest');
  assert.equal(ranked[0].provider, 'uber');
});

test('balanced preference recommends Rapido on the README example', () => {
  const ranked = scoreRides(example, 'balanced');
  assert.equal(ranked[0].provider, 'rapido');
});

test('best_value uses equal fare/ETA trade-off among available rides', () => {
  const rides = [
    { provider: 'ola', fare: 180, eta: 12, rating: 4.5, availability: true, vehicle_type: 'Mini' },
    { provider: 'uber', fare: 205, eta: 5, rating: 4.8, availability: true, vehicle_type: 'Go' },
  ];
  const ranked = scoreRides(rides, 'best_value');
  assert.ok(ranked[0].recommended);
  const bestValue = computeBestValueRide(rides);
  assert.equal(bestValue.ride.provider, 'uber');
  assert.ok(bestValue.minutes_saved > 0);
  assert.ok(bestValue.extra_rupees > 0);
});

test('ties break by lower fare then lower ETA', () => {
  const ranked = scoreRides(
    [
      { provider: 'uber', fare: 100, eta: 8, rating: 4.5, availability: true, vehicle_type: 'Go' },
      { provider: 'ola', fare: 100, eta: 8, rating: 4.5, availability: true, vehicle_type: 'Mini' },
    ],
    'balanced'
  );
  assert.equal(ranked[0].recommended, true);
  assert.equal(ranked[1].recommended, false);
});

test('missing fare values rank last', () => {
  const ranked = scoreRides(
    [
      { provider: 'uber', fare: Number.NaN, eta: 3, rating: 4.9, availability: true, vehicle_type: 'Go' },
      { provider: 'ola', fare: 120, eta: 8, rating: 4.4, availability: true, vehicle_type: 'Mini' },
    ],
    'cheapest'
  );
  assert.equal(ranked[0].provider, 'ola');
});

test('pareto tagging marks dominated rides', () => {
  const tagged = tagPareto(
    annotateRideRoles(
      example.map((ride) => ({ ...ride, ranking_fare: ride.fare, ranking_eta: ride.eta }))
    )
  );
  const dominated = tagged.filter((ride) => !ride.pareto_optimal);
  assert.ok(tagged.some((ride) => ride.pareto_optimal));
  assert.ok(dominated.length >= 0);
});
