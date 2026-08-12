/**
 * Shared city ride pricing helpers — distance baseline + per-search surge.
 */

function randomFloat(min, max) {
  return min + Math.random() * (max - min);
}

function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/**
 * Draw a surge multiplier for one provider quote on this search.
 * @param {[number, number]} range inclusive-ish [min, max]
 */
function drawSurge(range) {
  const [min, max] = range;
  return randomFloat(min, max);
}

/**
 * Small independent jitter so vehicle quotes aren't identical clones.
 * @param {number} [pct=0.04] ± percentage (0.04 = ±4%)
 */
function drawNoise(pct = 0.04) {
  return 1 + randomFloat(-pct, pct);
}

/**
 * @param {number} distanceKm
 * @param {number} durationMin
 * @param {{ base: number, perKm: number, perMin: number }} rates
 * @param {{ surge: number, noise?: number, minFare?: number }} market
 */
function calcMarketFare(distanceKm, durationMin, rates, market) {
  const baseline =
    rates.base + distanceKm * rates.perKm + durationMin * rates.perMin;
  const surge = market.surge ?? 1;
  const noise = market.noise ?? 1;
  const minFare = market.minFare ?? 30;
  return Math.round(Math.max(minFare, baseline * surge * noise) * 100) / 100;
}

/**
 * @param {number} durationMin
 * @param {[number, number]} pickupWaitRange
 */
function calcTripEta(durationMin, pickupWaitRange) {
  const [minWait, maxWait] = pickupWaitRange;
  const pickupWait = randomInt(minWait, maxWait);
  return Math.max(1, pickupWait + Math.round(durationMin));
}

module.exports = {
  randomFloat,
  randomInt,
  drawSurge,
  drawNoise,
  calcMarketFare,
  calcTripEta,
};
