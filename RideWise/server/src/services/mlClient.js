const { env } = require('../config/env');

const DEFAULT_TIMEOUT_MS = 3000;

/**
 * Call FastAPI /predict. Returns predicted fare/ETA or null on failure.
 */
async function predictFareEta(features) {
  if (!env.mlServiceUrl) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.mlTimeoutMs);

  try {
    const response = await fetch(`${env.mlServiceUrl}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: features.provider,
        pickup_zone: features.pickup_zone,
        drop_zone: features.drop_zone,
        distance_km: features.distance_km,
        hour_of_day: features.hour_of_day,
        day_of_week: features.day_of_week,
        vehicle_type: features.vehicle_type,
        duration_min: features.duration_min,
        is_weekend: Boolean(features.is_weekend),
        is_peak: Boolean(features.is_peak),
        demand: features.demand,
        traffic: features.traffic,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const predicted_fare = Number(data.predicted_fare);
    const predicted_eta = Number(data.predicted_eta);

    if (!Number.isFinite(predicted_fare) || !Number.isFinite(predicted_eta)) {
      return null;
    }

    if (predicted_fare <= 0 || predicted_eta <= 0) {
      return null;
    }

    return {
      predicted_fare: Math.round(predicted_fare * 100) / 100,
      predicted_eta: Math.max(1, Math.round(predicted_eta)),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { predictFareEta, DEFAULT_TIMEOUT_MS };
