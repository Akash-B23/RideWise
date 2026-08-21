/**
 * Deterministic city ride pricing — same inputs always produce the same quote.
 */
const { PROVIDER_PRICING } = require('./pricing.config');

function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * @param {object} providerCfg
 * @param {{ is_peak?: boolean, is_weekend?: boolean, is_night?: boolean, demand?: number }} context
 */
function calcSurge(providerCfg, context = {}) {
  const demand = Number(context.demand);
  const demandTerm = Number.isFinite(demand) ? (demand - 0.5) * providerCfg.demandCoeff : 0;

  let surge = 1 + demandTerm;
  if (context.is_peak) surge += providerCfg.peakLift;
  if (context.is_weekend) surge += providerCfg.weekendLift;
  if (context.is_night) surge += providerCfg.nightLift;

  return roundMoney(clamp(surge, providerCfg.surgeMin, providerCfg.surgeMax));
}

/**
 * @param {number} distanceKm
 * @param {number} durationMin
 * @param {{ base: number, perKm: number, perMin: number }} rates
 * @param {{ surge: number, minFare?: number, fareMultiplier?: number }} market
 */
function calcMarketFare(distanceKm, durationMin, rates, market) {
  const km = Number(distanceKm) || 0;
  const minutes = Number(durationMin) || 0;
  const baseline = rates.base + km * rates.perKm + minutes * rates.perMin;
  const surge = market.surge ?? 1;
  const zoneMult = market.fareMultiplier ?? 1;
  const minFare = market.minFare ?? 30;
  return roundMoney(Math.max(minFare, baseline * surge * zoneMult));
}

/**
 * @param {number} durationMin
 * @param {number} waitMin
 * @param {number} [etaMultiplier=1]
 */
function calcTripEta(durationMin, waitMin, etaMultiplier = 1) {
  const duration = Number(durationMin) || 0;
  const wait = Number(waitMin) || 0;
  const mult = Number(etaMultiplier) || 1;
  return Math.max(1, Math.round(wait + duration * mult));
}

function isVehicleAvailable(minAvailability, availabilityScore) {
  const threshold = Number(minAvailability) || 0;
  const score = Number(availabilityScore);
  const resolved = Number.isFinite(score) ? score : 0.7;
  return resolved >= threshold;
}

/**
 * Build deterministic quotes for one provider catalog.
 * @param {string} providerId
 * @param {Array<{ vehicle_type: string, rating: number }>} catalog
 * @param {{
 *   distanceKm: number,
 *   durationMin: number,
 *   demand?: number,
 *   is_peak?: boolean,
 *   is_weekend?: boolean,
 *   is_night?: boolean,
 *   fare_multiplier?: number,
 *   eta_multiplier?: number,
 *   availability_score?: number,
 * }} context
 */
function buildQuotes(providerId, catalog, context = {}) {
  const providerCfg = PROVIDER_PRICING[providerId];
  if (!providerCfg) {
    return [];
  }

  const distanceKm = Number(context.distanceKm) || 0;
  const durationMin = Number(context.durationMin) || 0;
  const surge = calcSurge(providerCfg, context);

  return (catalog || []).map((vehicle) => {
    const rates = providerCfg.vehicles[vehicle.vehicle_type];
    if (!rates) {
      return null;
    }

    const fare = calcMarketFare(distanceKm, durationMin, rates, {
      surge,
      minFare: providerCfg.minFare,
      fareMultiplier: context.fare_multiplier ?? 1,
    });
    const eta = calcTripEta(durationMin, rates.waitMin, context.eta_multiplier ?? 1);
    const availability = isVehicleAvailable(
      rates.minAvailability,
      context.availability_score
    );

    return {
      provider: providerId,
      fare,
      eta,
      surge,
      rating: Number(vehicle.rating),
      availability,
      vehicle_type: vehicle.vehicle_type,
    };
  }).filter(Boolean);
}

function getVehicleRates(providerId, vehicleType) {
  return PROVIDER_PRICING[providerId]?.vehicles?.[vehicleType] || null;
}

function getProviderConfig(providerId) {
  return PROVIDER_PRICING[providerId] || null;
}

module.exports = {
  calcSurge,
  calcMarketFare,
  calcTripEta,
  isVehicleAvailable,
  buildQuotes,
  getVehicleRates,
  getProviderConfig,
  roundMoney,
};
