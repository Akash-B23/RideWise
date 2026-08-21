const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isDominated, tagPareto } = require('./pareto');

const rides = [
  { provider: 'ola', vehicle_type: 'Mini', fare: 180, eta: 12, ranking_fare: 180, ranking_eta: 12 },
  { provider: 'uber', vehicle_type: 'Go', fare: 205, eta: 5, ranking_fare: 205, ranking_eta: 5 },
  { provider: 'rapido', vehicle_type: 'Cab', fare: 210, eta: 13, ranking_fare: 210, ranking_eta: 13 },
];

test('a ride that is both more expensive and slower is dominated', () => {
  assert.equal(isDominated(rides[2], rides), true);
});

test('cheapest and fastest options stay on the Pareto front', () => {
  const tagged = tagPareto(rides);
  assert.equal(tagged[0].pareto_optimal, true);
  assert.equal(tagged[1].pareto_optimal, true);
  assert.equal(tagged[2].pareto_optimal, false);
});
