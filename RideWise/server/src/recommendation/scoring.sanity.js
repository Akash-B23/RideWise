/**
 * Sanity checks for the recommendation engine.
 * Run: node src/recommendation/scoring.sanity.js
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

function printRanked(label, rides) {
  console.log(`\n--- ${label} ---`);
  rides.forEach((ride, index) => {
    const flag = ride.recommended ? ' ★ recommended' : '';
    console.log(
      `${index + 1}. ${ride.provider} | fare ₹${ride.fare} | eta ${ride.eta}m | score ${ride.recommendation_score}${flag}`
    );
  });
}

console.log('RideWise scoring sanity checks\n');

const balanced = scoreRides(readmeExample, 'balanced');
printRanked('balanced (README example)', balanced);
assert(
  balanced[0].provider === 'rapido',
  'balanced preference recommends Rapido (README example)'
);
assert(
  balanced.filter((ride) => ride.recommended).length === 1,
  'exactly one ride is flagged recommended'
);

const cheapest = scoreRides(readmeExample, 'cheapest');
printRanked('cheapest', cheapest);
assert(
  cheapest[0].provider === 'ola',
  'cheapest preference recommends Ola (lowest fare)'
);

const fastest = scoreRides(readmeExample, 'fastest');
printRanked('fastest', fastest);
assert(
  fastest[0].provider === 'uber',
  'fastest preference recommends Uber (lowest ETA)'
);

const withUnavailable = scoreRides(
  [
    ...readmeExample,
    { provider: 'ola', fare: 170, eta: 9, rating: 4.3, availability: false, vehicle_type: 'Bike' },
  ],
  'balanced'
);
printRanked('balanced with unavailable Ola Bike', withUnavailable);
assert(
  withUnavailable[withUnavailable.length - 1].provider === 'ola' &&
    withUnavailable[withUnavailable.length - 1].vehicle_type === 'Bike',
  'unavailable ride ranks last despite low fare'
);

assert(scoreRides([], 'balanced').length === 0, 'empty input returns empty array');

try {
  scoreRides(readmeExample, 'luxury');
  throw new Error('expected invalid preference to throw');
} catch (err) {
  assert(
    err.message.includes('Unknown preference'),
    'invalid preference throws a clear error'
  );
}

console.log('\nAll sanity checks passed.');
