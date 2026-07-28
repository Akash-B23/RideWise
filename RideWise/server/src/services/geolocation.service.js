/**
 * Deterministic Bangalore-oriented zone heuristics (no external geo API).
 */

const ZONE_ALIASES = {
  koramangala: ['koramangala', 'koramangla', 'kormangala'],
  indiranagar: ['indiranagar', 'indirnagar', 'indira nagar'],
  whitefield: ['whitefield', 'white field', 'itpl'],
  mg_road: ['mg road', 'mgroad', 'm.g. road', 'mahatma gandhi'],
  jayanagar: ['jayanagar', 'jaya nagar'],
  hebbal: ['hebbal', 'hebbal flyover'],
  electronic_city: ['electronic city', 'ecity', 'e-city', 'electroniccity'],
  yelahanka: ['yelahanka', 'yelahanka new town'],
  banashankari: ['banashankari', 'bsk', 'banashankri'],
};

const ZONE_CENTROIDS = {
  koramangala: { lat: 12.9352, lng: 77.6245 },
  indiranagar: { lat: 12.9784, lng: 77.6408 },
  whitefield: { lat: 12.9698, lng: 77.75 },
  mg_road: { lat: 12.975, lng: 77.6063 },
  jayanagar: { lat: 12.9308, lng: 77.5838 },
  hebbal: { lat: 13.0358, lng: 77.597 },
  electronic_city: { lat: 12.8399, lng: 77.677 },
  yelahanka: { lat: 13.1007, lng: 77.5963 },
  banashankari: { lat: 12.925, lng: 77.546 },
  default: { lat: 12.9716, lng: 77.5946 },
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveZone(locationText) {
  const normalized = normalizeText(locationText);
  if (!normalized) {
    return 'default';
  }

  for (const [zone, aliases] of Object.entries(ZONE_ALIASES)) {
    if (aliases.some((alias) => normalized.includes(alias))) {
      return zone;
    }
  }

  return 'default';
}

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function haversineKm(a, b) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function estimateDistanceKm(pickupZone, dropZone) {
  const pickup = ZONE_CENTROIDS[pickupZone] || ZONE_CENTROIDS.default;
  const drop = ZONE_CENTROIDS[dropZone] || ZONE_CENTROIDS.default;
  const distance = haversineKm(pickup, drop);
  return Math.max(1.5, Math.round(distance * 100) / 100);
}

/**
 * Build ML feature inputs from free-text pickup/destination.
 * @param {string} pickup
 * @param {string} destination
 * @param {Date} [now]
 */
function buildRouteFeatures(pickup, destination, now = new Date()) {
  const pickup_zone = resolveZone(pickup);
  const drop_zone = resolveZone(destination);
  const distance_km = estimateDistanceKm(pickup_zone, drop_zone);

  return {
    pickup_zone,
    drop_zone,
    distance_km,
    hour_of_day: now.getHours(),
    day_of_week: DAYS[now.getDay()],
  };
}

module.exports = {
  resolveZone,
  estimateDistanceKm,
  buildRouteFeatures,
  ZONE_ALIASES,
  ZONE_CENTROIDS,
};
