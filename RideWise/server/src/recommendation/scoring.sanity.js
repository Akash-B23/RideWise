/**
 * Sanity checks for the recommendation engine.
 * Run: node src/recommendation/scoring.sanity.js
 * Prefer `npm test` for the full suite.
 */

const { scoreRides } = require('./scoring');

const readmeExample = [
  { provider: 'uber', fare: 220, eta: 3, rating: 4.8, availability: true, vehicle_type: 'Sedan' },
  { provider: 'ola', fare: 180, eta: 10, rating: 4.5, availability: true, vehicle_type: 'Mini' },
  { provider: 'rapido', fare: 195, eta: 5, rating: 4.7, availability: true, vehicle_type: 'Bike' },
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(`FAIL: ${message}`);
  }
  console.log(`PASS: ${message}`);
}

const balanced = scoreRides(readmeExample, 'balanced');
assert(balanced[0].provider === 'rapido', 'balanced preference recommends Rapido (README example)');
assert(balanced.filter((ride) => ride.recommended).length === 1, 'exactly one ride is flagged recommended');

const cheapest = scoreRides(readmeExample, 'cheapest');
assert(cheapest[0].provider === 'ola', 'cheapest preference recommends Ola (lowest fare)');

const fastest = scoreRides(readmeExample, 'fastest');
assert(fastest[0].provider === 'uber', 'fastest preference recommends Uber (lowest ETA)');

assert(scoreRides([], 'balanced').length === 0, 'empty input returns empty array');

try {
  scoreRides(readmeExample, 'luxury');
  throw new Error('expected invalid preference to throw');
} catch (err) {
  assert(err.message.includes('Unknown preference'), 'invalid preference throws a clear error');
}

console.log('\nAll sanity checks passed.');
