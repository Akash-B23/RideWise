/**
 * Smoke checks for geolocation + mlClient.
 * Run from server/: node src/services/geoMl.smoke.js
 * Expects ML service optionally running on ML_SERVICE_URL.
 */

const geo = require('./geolocation.service');
const { predictFareEta } = require('./mlClient');

function assert(condition, message) {
  if (!condition) {
    throw new Error(`FAIL: ${message}`);
  }
  console.log(`PASS: ${message}`);
}

async function main() {
  console.log('RideWise geo + mlClient smoke\n');

  assert(geo.resolveZone('Koramangala 5th Block') === 'koramangala', 'known zone maps');
  assert(geo.resolveZone('somewhere unknown xyz') === 'default', 'unknown falls back to default');

  const features = geo.buildRouteFeatures('Koramangala', 'Indiranagar');
  assert(features.pickup_zone === 'koramangala', 'pickup zone from buildRouteFeatures');
  assert(features.drop_zone === 'indiranagar', 'drop zone from buildRouteFeatures');
  assert(features.distance_km > 0, 'distance_km > 0 for distinct zones');
  assert(
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].includes(features.day_of_week),
    'day_of_week is valid'
  );

  const sameZone = geo.buildRouteFeatures('Koramangala', 'Koramangala');
  assert(sameZone.distance_km >= 1.5, 'same-zone distance has a floor');

  const prediction = await predictFareEta({
    provider: 'uber',
    ...features,
  });

  if (prediction) {
    assert(Number.isFinite(prediction.predicted_fare), 'ML up: predicted_fare is a number');
    assert(prediction.predicted_eta >= 1, 'ML up: predicted_eta >= 1');
    console.log('ML response:', prediction);
  } else {
    console.log('INFO: ML service unreachable — soft-fail returned null (expected if ML is down)');
  }

  const unreachable = await predictFareEta({
    provider: 'uber',
    pickup_zone: 'koramangala',
    drop_zone: 'indiranagar',
    distance_km: 6.5,
    hour_of_day: 12,
    day_of_week: 'Mon',
  });
  // Always must not throw; null or object both OK depending on ML state
  assert(unreachable === null || typeof unreachable === 'object', 'predictFareEta never throws');

  console.log('\nAll geo/mlClient smoke checks passed.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
