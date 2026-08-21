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

  assert(geo.resolveZone('Anna Nagar West') === 'anna_nagar', 'known zone maps');
  assert(geo.matchZone('somewhere unknown xyz').resolved === false, 'unknown is unresolved');
  assert(geo.matchZone('Anna Nagar').resolved === true, 'known zone is resolved');

  const features = geo.buildRouteFeatures('Anna Nagar', 'T Nagar');
  assert(features.pickup_zone === 'anna_nagar', 'pickup zone from buildRouteFeatures');
  assert(features.drop_zone === 't_nagar', 'drop zone from buildRouteFeatures');
  assert(features.pickup_resolved && features.destination_resolved, 'route zones resolved');
  assert(features.distance_km > 0, 'distance_km > 0 for distinct zones');
  assert(
    features.pickup_coords &&
      Number.isFinite(features.pickup_coords.lat) &&
      Number.isFinite(features.pickup_coords.lng),
    'pickup_coords present'
  );
  assert(
    features.destination_coords &&
      Number.isFinite(features.destination_coords.lat) &&
      Number.isFinite(features.destination_coords.lng),
    'destination_coords present'
  );

  const { buildQuotes } = require('./providers/pricing');
  const catalog = [{ vehicle_type: 'Go', rating: 4.7 }];
  const shortFare = buildQuotes('uber', catalog, { distanceKm: 5, durationMin: 12, demand: 0.5 })[0].fare;
  const longFare = buildQuotes('uber', catalog, { distanceKm: 20, durationMin: 40, demand: 0.5 })[0].fare;
  assert(longFare > shortFare, 'simulated fare scales with distance');
  assert(Number.isFinite(features.demand), 'zone demand present');
  assert(
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].includes(features.day_of_week),
    'day_of_week is valid'
  );

  const sameZone = geo.buildRouteFeatures('Anna Nagar', 'Anna Nagar');
  assert(sameZone.distance_km >= 1.5, 'same-zone distance has a floor');

  const prediction = await predictFareEta({
    provider: 'uber',
    pickup_zone: features.pickup_zone,
    drop_zone: features.drop_zone,
    distance_km: features.distance_km,
    hour_of_day: features.hour_of_day,
    day_of_week: features.day_of_week,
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
    pickup_zone: 'anna_nagar',
    drop_zone: 't_nagar',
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
