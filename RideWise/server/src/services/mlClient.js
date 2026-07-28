const { env } = require('../config/env');

const DEFAULT_TIMEOUT_MS = 3000;

/**
 * Call FastAPI /predict. Returns { predicted_fare, predicted_eta } or null on failure.
 * Soft-fails — never throws to the caller for network/timeout/HTTP errors.
 *
 * @param {{
 *   provider: string,
 *   pickup_zone: string,
 *   drop_zone: string,
 *   distance_km: number,
 *   hour_of_day: number,
 *   day_of_week: string,
 * }} features
 * @returns {Promise<{ predicted_fare: number, predicted_eta: number } | null>}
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
      body: JSON.stringify(features),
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
