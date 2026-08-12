/**
 * Gate D API smoke: search / recommendation / history / providers / health
 * Run: node src/scripts/apiSmoke.js
 * Requires backend :5000. ML up/down controlled by ML_SERVICE_URL.
 */
const BASE = process.env.API_BASE || 'http://localhost:5000';

async function request(method, path, body) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json().catch(() => ({}));
  return { status: response.status, json };
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`FAIL: ${message}`);
  }
  console.log(`PASS: ${message}`);
}

async function main() {
  console.log('RideWise API smoke (Gate D)\n');

  const health = await request('GET', '/api/health');
  assert(health.status === 200, 'GET /api/health 200');

  const providers = await request('GET', '/api/providers');
  assert(providers.status === 200 && Array.isArray(providers.json.data), 'GET /api/providers');

  const search = await request('POST', '/api/rides/search', {
    pickup: 'Anna Nagar',
    destination: 'T Nagar',
    preference: 'balanced',
  });
  assert(search.status === 201, `POST /api/rides/search ${search.status}`);
  assert(search.json.data?.search_id, 'search returns search_id');
  assert(Array.isArray(search.json.data.rides) && search.json.data.rides.length > 0, 'search returns rides');
  assert(search.json.data.recommendation, 'search returns recommendation');
  assert(search.json.data.pickup_zone === 'anna_nagar', 'search returns pickup_zone');
  assert(search.json.data.drop_zone === 't_nagar', 'search returns drop_zone');
  assert(search.json.data.pickup_coords?.lat, 'search returns pickup_coords');
  assert(search.json.data.destination_coords?.lng, 'search returns destination_coords');
  assert(
    search.json.data.rides.filter((r) => r.recommended).length === 1,
    'exactly one recommended ride'
  );

  const top = search.json.data.rides[0];
  assert(typeof top.fare === 'number', 'fare is number');
  assert(typeof top.eta === 'number', 'eta is number');
  assert('predicted_fare' in top && 'predicted_eta' in top, 'additive predicted_* fields present');
  assert(typeof top.recommendation_score === 'number', 'recommendation_score present');

  const searchId = search.json.data.search_id;
  const rec = await request('GET', `/api/recommendation/${searchId}`);
  assert(rec.status === 200, 'GET /api/recommendation/:id 200');
  assert(Array.isArray(rec.json.data.explanation), 'explanation is string array');
  assert(rec.json.data.explanation.length > 0, 'explanation non-empty');

  const history = await request('GET', '/api/history');
  assert(history.status === 200 && Array.isArray(history.json.data), 'GET /api/history');
  assert(
    history.json.data.some((row) => row.id === searchId),
    'history includes new search'
  );

  console.log('\nSample recommendation fare/eta:', {
    fare: top.fare,
    eta: top.eta,
    predicted_fare: top.predicted_fare,
    predicted_eta: top.predicted_eta,
    provider: top.provider,
  });
  console.log('\nAll Gate D checks passed.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
