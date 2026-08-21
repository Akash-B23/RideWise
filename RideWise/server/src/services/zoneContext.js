/**
 * Deterministic Chennai zone context from pickup/drop + clock.
 * Pure — no DB or HTTP.
 */
const {
  ZONE_PROFILES,
  PEAK_HOURS,
  WEEKEND_DAYS,
  NIGHT_HOURS,
  PEAK_DEMAND_LIFT,
  PEAK_TRAFFIC_LIFT,
  WEEKEND_DEMAND_LIFT,
} = require('./zones.config');

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function getZoneProfile(zone) {
  return ZONE_PROFILES[zone] || ZONE_PROFILES.default;
}

function buildZoneContext(pickupZone, dropZone, hourOfDay, dayOfWeek) {
  const hour = Number(hourOfDay) || 0;
  const day = String(dayOfWeek || 'Mon');
  const pickup = getZoneProfile(pickupZone);
  const drop = getZoneProfile(dropZone);

  const is_peak = PEAK_HOURS.includes(hour);
  const is_weekend = WEEKEND_DAYS.includes(day);
  const is_night = NIGHT_HOURS.includes(hour);

  let demand = (pickup.demand + drop.demand) / 2;
  let traffic = (pickup.traffic + drop.traffic) / 2;

  if (is_peak) {
    demand += PEAK_DEMAND_LIFT;
    traffic += PEAK_TRAFFIC_LIFT;
  }
  if (is_weekend) {
    demand += WEEKEND_DEMAND_LIFT;
  }

  demand = clamp01(demand);
  traffic = clamp01(traffic);

  const fare_multiplier =
    ((pickup.fare_multiplier + drop.fare_multiplier) / 2) * (1 + traffic * 0.08);
  const eta_multiplier =
    ((pickup.eta_multiplier + drop.eta_multiplier) / 2) * (1 + traffic * 0.15);
  const availability_score = clamp01(
    ((pickup.availability + drop.availability) / 2) * (1 - traffic * 0.28)
  );

  return {
    pickup_zone: pickupZone,
    drop_zone: dropZone,
    hour_of_day: hour,
    day_of_week: day,
    is_peak,
    is_weekend,
    is_night,
    demand: round4(demand),
    traffic: round4(traffic),
    fare_multiplier: round4(fare_multiplier),
    eta_multiplier: round4(eta_multiplier),
    availability_score: round4(availability_score),
  };
}

function round4(value) {
  return Math.round(value * 10000) / 10000;
}

module.exports = { buildZoneContext, getZoneProfile, clamp01 };
