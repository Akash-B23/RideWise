/**
 * Chennai zone heuristics + Nominatim geocoding + OpenRouteService routing.
 * RideWise models short metro hops — not TN outstation taxi pricing.
 */

const { env } = require('../config/env');
const { buildZoneContext } = require('./zoneContext');

const ZONE_ALIASES = {
  anna_nagar: ['anna nagar', 'annanagar'],
  t_nagar: ['t nagar', 't.nagar', 'tnagar', 'thyagaraya', 'thyagarajanagar'],
  adyar: ['adyar'],
  velachery: ['velachery'],
  omr: ['omr', 'sholinganallur', 'ecr'],
  airport: [
    'chennai international airport',
    'chennai airport',
    'meenambakkam',
    'airport',
  ],
  egmore: ['egmore', 'chennai central', 'central station'],
  porur: ['porur'],
  tambaram: ['tambaram'],
};

const ZONE_LABELS = {
  anna_nagar: 'Anna Nagar',
  t_nagar: 'T Nagar',
  adyar: 'Adyar',
  velachery: 'Velachery',
  omr: 'OMR',
  airport: 'Chennai International Airport',
  egmore: 'Egmore',
  porur: 'Porur',
  tambaram: 'Tambaram',
};

/** Nominatim queries for known zones — avoid ambiguous names like bare "Airport". */
const ZONE_GEOCODE_QUERIES = {
  anna_nagar: 'Anna Nagar, Chennai, Tamil Nadu, India',
  t_nagar: 'T Nagar, Chennai, Tamil Nadu, India',
  adyar: 'Adyar, Chennai, Tamil Nadu, India',
  velachery: 'Velachery, Chennai, Tamil Nadu, India',
  omr: 'Sholinganallur, OMR, Chennai, Tamil Nadu, India',
  airport: 'Chennai International Airport, Meenambakkam, Chennai, India',
  egmore: 'Egmore, Chennai, Tamil Nadu, India',
  porur: 'Porur, Chennai, Tamil Nadu, India',
  tambaram: 'Tambaram, Chennai, Tamil Nadu, India',
};

/** Chennai metro viewbox: left, top, right, bottom (lon/lat). */
const CHENNAI_VIEWBOX = '79.9,13.35,80.45,12.75';

const ZONE_CENTROIDS = {
  anna_nagar: { lat: 13.085, lng: 80.2101 },
  t_nagar: { lat: 13.0418, lng: 80.2341 },
  adyar: { lat: 13.0012, lng: 80.2565 },
  velachery: { lat: 12.975, lng: 80.2212 },
  omr: { lat: 12.899, lng: 80.2279 },
  airport: { lat: 12.9941, lng: 80.1709 },
  egmore: { lat: 13.0732, lng: 80.2609 },
  porur: { lat: 13.0358, lng: 80.1562 },
  tambaram: { lat: 12.9249, lng: 80.1 },
  default: { lat: 13.0827, lng: 80.2707 },
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const NOMINATIM_USER_AGENT =
  'RideWise/1.0 (ride-comparison app; contact: ridewise-dev@localhost)';
const NOMINATIM_MIN_INTERVAL_MS = 1100;
const URBAN_SPEED_KMH = 25;

/** @type {Map<string, { lat: number, lng: number }>} */
const geocodeCache = new Map();

let lastNominatimAt = 0;
let nominatimQueue = Promise.resolve();

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * @returns {{ zone: string, resolved: boolean }}
 */
function matchZone(locationText) {
  const normalized = normalizeText(locationText);
  if (!normalized) {
    return { zone: 'default', resolved: false };
  }

  for (const [zone, aliases] of Object.entries(ZONE_ALIASES)) {
    if (aliases.some((alias) => normalized.includes(alias))) {
      return { zone, resolved: true };
    }
  }

  return { zone: 'default', resolved: false };
}

function resolveZone(locationText) {
  return matchZone(locationText).zone;
}

function listSupportedAreas() {
  return Object.values(ZONE_LABELS);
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

function getZoneCentroid(zone) {
  return ZONE_CENTROIDS[zone] || ZONE_CENTROIDS.default;
}

function estimateDistanceKm(pickupZone, dropZone) {
  const pickup = getZoneCentroid(pickupZone);
  const drop = getZoneCentroid(dropZone);
  const distance = haversineKm(pickup, drop);
  return Math.max(1.5, Math.round(distance * 100) / 100);
}

/**
 * Straight-line fallback when OpenRouteService is unavailable.
 * @param {{ lat: number, lng: number }} origin
 * @param {{ lat: number, lng: number }} dest
 * @returns {{ distanceKm: number, durationMin: number }}
 */
function estimateRouteFromCoords(origin, dest) {
  const distanceKm = Math.max(1.5, Math.round(haversineKm(origin, dest) * 100) / 100);
  const durationMin = Math.max(3, Math.round((distanceKm / URBAN_SPEED_KMH) * 60));
  return { distanceKm, durationMin };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function enqueueNominatim(task) {
  const run = nominatimQueue.then(task, task);
  nominatimQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

async function waitForNominatimSlot() {
  const elapsed = Date.now() - lastNominatimAt;
  if (elapsed < NOMINATIM_MIN_INTERVAL_MS) {
    await sleep(NOMINATIM_MIN_INTERVAL_MS - elapsed);
  }
  lastNominatimAt = Date.now();
}

/**
 * Build a Chennai-biased Nominatim query from free text / known zone labels.
 * @param {string} address
 */
function buildGeocodeQuery(address) {
  const match = matchZone(address);
  if (match.resolved && ZONE_GEOCODE_QUERIES[match.zone]) {
    return ZONE_GEOCODE_QUERIES[match.zone];
  }

  const normalized = normalizeText(address);
  if (
    normalized.includes('chennai') ||
    normalized.includes('tamil nadu') ||
    normalized.includes('tamilnadu')
  ) {
    return String(address).trim();
  }

  return `${String(address).trim()}, Chennai, Tamil Nadu, India`;
}

/**
 * Geocode a free-text address via OpenStreetMap Nominatim (India / Chennai biased).
 * @param {string} address
 * @returns {Promise<{ lat: number, lng: number }>}
 */
async function geocodeAddress(address) {
  const query = buildGeocodeQuery(address);
  const cacheKey = normalizeText(query);
  if (!cacheKey) {
    const error = new Error(`Location not found: ${address}`);
    error.status = 400;
    error.code = 'LOCATION_NOT_FOUND';
    throw error;
  }

  if (geocodeCache.has(cacheKey)) {
    return geocodeCache.get(cacheKey);
  }

  return enqueueNominatim(async () => {
    if (geocodeCache.has(cacheKey)) {
      return geocodeCache.get(cacheKey);
    }

    await waitForNominatimSlot();

    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('q', query);
    url.searchParams.set('format', 'json');
    url.searchParams.set('limit', '1');
    url.searchParams.set('countrycodes', 'in');
    url.searchParams.set('viewbox', CHENNAI_VIEWBOX);
    url.searchParams.set('bounded', '0');

    const response = await fetch(url.toString(), {
      headers: {
        'User-Agent': NOMINATIM_USER_AGENT,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const error = new Error(`Location not found: ${address}`);
      error.status = 400;
      error.code = 'LOCATION_NOT_FOUND';
      throw error;
    }

    const results = await response.json();
    if (!Array.isArray(results) || results.length === 0) {
      const error = new Error(`Location not found: ${address}`);
      error.status = 400;
      error.code = 'LOCATION_NOT_FOUND';
      throw error;
    }

    const lat = Number(results[0].lat);
    const lng = Number(results[0].lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      const error = new Error(`Location not found: ${address}`);
      error.status = 400;
      error.code = 'LOCATION_NOT_FOUND';
      throw error;
    }

    const coords = { lat, lng };
    geocodeCache.set(cacheKey, coords);
    return coords;
  });
}

/**
 * Road distance/duration via OpenRouteService Directions API (driving-car).
 * @param {{ lat: number, lng: number }} originCoords
 * @param {{ lat: number, lng: number }} destCoords
 * @returns {Promise<{ distanceKm: number, durationMin: number }>}
 */
async function getRouteDistance(originCoords, destCoords) {
  if (!env.orsApiKey) {
    const error = new Error('ORS_API_KEY is not configured');
    error.code = 'ORS_UNAVAILABLE';
    throw error;
  }

  const response = await fetch(
    'https://api.openrouteservice.org/v2/directions/driving-car',
    {
      method: 'POST',
      headers: {
        Authorization: env.orsApiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        coordinates: [
          [originCoords.lng, originCoords.lat],
          [destCoords.lng, destCoords.lat],
        ],
      }),
    }
  );

  if (!response.ok) {
    const error = new Error(`OpenRouteService request failed (${response.status})`);
    error.code = 'ORS_UNAVAILABLE';
    throw error;
  }

  const payload = await response.json();
  const summary = payload?.routes?.[0]?.summary;
  if (!summary || typeof summary.distance !== 'number' || typeof summary.duration !== 'number') {
    const error = new Error('OpenRouteService returned an empty route');
    error.code = 'ORS_UNAVAILABLE';
    throw error;
  }

  return {
    distanceKm: Math.max(0.1, Math.round((summary.distance / 1000) * 100) / 100),
    durationMin: Math.max(1, Math.round(summary.duration / 60)),
  };
}

/**
 * Build ML + map feature inputs from free-text pickup/destination.
 * @param {string} pickup
 * @param {string} destination
 * @param {Date} [now]
 * @param {{ distanceKm?: number, durationMin?: number, pickupCoords?: { lat: number, lng: number }, destinationCoords?: { lat: number, lng: number } }} [override]
 */
function buildRouteFeatures(pickup, destination, now = new Date(), override = null) {
  const pickupMatch = matchZone(pickup);
  const dropMatch = matchZone(destination);
  const pickupCentroid = getZoneCentroid(pickupMatch.zone);
  const dropCentroid = getZoneCentroid(dropMatch.zone);

  const distance_km =
    override?.distanceKm !== undefined && override?.distanceKm !== null
      ? override.distanceKm
      : estimateDistanceKm(pickupMatch.zone, dropMatch.zone);

  const pickup_coords = override?.pickupCoords || {
    lat: pickupCentroid.lat,
    lng: pickupCentroid.lng,
  };
  const destination_coords = override?.destinationCoords || {
    lat: dropCentroid.lat,
    lng: dropCentroid.lng,
  };

  const features = {
    pickup_zone: pickupMatch.zone,
    drop_zone: dropMatch.zone,
    pickup_resolved: pickupMatch.resolved,
    destination_resolved: dropMatch.resolved,
    distance_km,
    hour_of_day: now.getHours(),
    day_of_week: DAYS[now.getDay()],
    pickup_coords,
    destination_coords,
  };

  if (override?.durationMin !== undefined && override?.durationMin !== null) {
    features.duration_min = override.durationMin;
  }

  const zone = buildZoneContext(
    features.pickup_zone,
    features.drop_zone,
    features.hour_of_day,
    features.day_of_week
  );

  return { ...features, ...zone };
}

/**
 * Geocode pickup/destination, then resolve road distance (ORS) with haversine fallback.
 * @param {string} pickup
 * @param {string} destination
 */
async function resolveTripRoute(pickup, destination) {
  const [pickupCoords, destinationCoords] = await Promise.all([
    geocodeAddress(pickup),
    geocodeAddress(destination),
  ]);

  let distanceKm;
  let durationMin;
  let source = 'openrouteservice';

  try {
    const route = await getRouteDistance(pickupCoords, destinationCoords);
    distanceKm = route.distanceKm;
    durationMin = route.durationMin;
  } catch (err) {
    console.warn(
      `[geolocation] OpenRouteService unavailable (${err.message}); falling back to haversine estimate`
    );
    const fallback = estimateRouteFromCoords(pickupCoords, destinationCoords);
    distanceKm = fallback.distanceKm;
    durationMin = fallback.durationMin;
    source = 'haversine';
  }

  const features = buildRouteFeatures(pickup, destination, new Date(), {
    distanceKm,
    durationMin,
    pickupCoords,
    destinationCoords,
  });

  return {
    ...features,
    distanceKm,
    durationMin,
    pickupCoords,
    destinationCoords,
    source,
  };
}

module.exports = {
  resolveZone,
  matchZone,
  estimateDistanceKm,
  estimateRouteFromCoords,
  buildRouteFeatures,
  getZoneCentroid,
  listSupportedAreas,
  haversineKm,
  geocodeAddress,
  getRouteDistance,
  resolveTripRoute,
  ZONE_ALIASES,
  ZONE_CENTROIDS,
  ZONE_LABELS,
};
