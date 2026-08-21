/**
 * Configurable Chennai zone characteristics (synthetic model, not live demand).
 * Values are 0–1 except multipliers (1.0 = baseline).
 */
const ZONE_PROFILES = {
  anna_nagar: {
    demand: 0.55,
    traffic: 0.5,
    availability: 0.72,
    fare_multiplier: 1.04,
    eta_multiplier: 1.05,
  },
  t_nagar: {
    demand: 0.82,
    traffic: 0.78,
    availability: 0.58,
    fare_multiplier: 1.16,
    eta_multiplier: 1.18,
  },
  adyar: {
    demand: 0.6,
    traffic: 0.55,
    availability: 0.7,
    fare_multiplier: 1.06,
    eta_multiplier: 1.08,
  },
  velachery: {
    demand: 0.58,
    traffic: 0.62,
    availability: 0.68,
    fare_multiplier: 1.05,
    eta_multiplier: 1.1,
  },
  omr: {
    demand: 0.7,
    traffic: 0.8,
    availability: 0.62,
    fare_multiplier: 1.12,
    eta_multiplier: 1.22,
  },
  airport: {
    demand: 0.75,
    traffic: 0.65,
    availability: 0.66,
    fare_multiplier: 1.14,
    eta_multiplier: 1.12,
  },
  egmore: {
    demand: 0.68,
    traffic: 0.7,
    availability: 0.64,
    fare_multiplier: 1.1,
    eta_multiplier: 1.14,
  },
  porur: {
    demand: 0.52,
    traffic: 0.58,
    availability: 0.7,
    fare_multiplier: 1.03,
    eta_multiplier: 1.08,
  },
  tambaram: {
    demand: 0.5,
    traffic: 0.55,
    availability: 0.74,
    fare_multiplier: 1.02,
    eta_multiplier: 1.06,
  },
  default: {
    demand: 0.5,
    traffic: 0.5,
    availability: 0.7,
    fare_multiplier: 1.0,
    eta_multiplier: 1.0,
  },
};

const PEAK_HOURS = [8, 9, 17, 18, 19, 20];
const WEEKEND_DAYS = ['Sat', 'Sun'];
const NIGHT_HOURS = [0, 1, 2, 3, 4, 5, 22, 23];

/** Extra demand/traffic applied during evening peak on commercial corridors. */
const PEAK_DEMAND_LIFT = 0.18;
const PEAK_TRAFFIC_LIFT = 0.22;
const WEEKEND_DEMAND_LIFT = 0.08;

module.exports = {
  ZONE_PROFILES,
  PEAK_HOURS,
  WEEKEND_DAYS,
  NIGHT_HOURS,
  PEAK_DEMAND_LIFT,
  PEAK_TRAFFIC_LIFT,
  WEEKEND_DEMAND_LIFT,
};
