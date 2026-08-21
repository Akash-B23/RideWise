const { buildQuotes, getProviderConfig } = require('./providers/pricing');
const { buildZoneContext } = require('./zoneContext');

const STABLE_RUPEES = 15;
const WAIT_SAVINGS_RUPEES = 20;
const HORIZON_HOURS = 2;

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function shiftClock(hour, day, addHours) {
  const dayIndex = Math.max(0, DAYS.indexOf(day));
  const total = hour + addHours;
  const nextHour = ((total % 24) + 24) % 24;
  const dayDelta = Math.floor(total / 24);
  const nextDay = DAYS[(dayIndex + dayDelta) % 7];
  return { hour: nextHour, day: nextDay };
}

function quoteRide(ride, context) {
  const catalog = [{ vehicle_type: ride.vehicle_type, rating: ride.rating }];
  const [quote] = buildQuotes(ride.provider, catalog, context);
  return quote || null;
}

/**
 * Synthetic fare trend for the recommended vehicle using the same pricing model.
 */
function estimateFareTrend(ride, route) {
  if (!ride || !getProviderConfig(ride.provider)) {
    return null;
  }

  const currentContext = {
    distanceKm: route.distanceKm ?? route.distance_km,
    durationMin: route.durationMin ?? route.duration_min,
    ...buildZoneContext(
      route.pickup_zone,
      route.drop_zone,
      route.hour_of_day,
      route.day_of_week
    ),
  };

  const current = quoteRide(ride, currentContext);
  if (!current) return null;

  let futureFare = current.fare;
  for (let step = 1; step <= HORIZON_HOURS; step += 1) {
    const shifted = shiftClock(route.hour_of_day, route.day_of_week, step);
    const futureContext = {
      distanceKm: currentContext.distanceKm,
      durationMin: currentContext.durationMin,
      ...buildZoneContext(route.pickup_zone, route.drop_zone, shifted.hour, shifted.day),
    };
    const future = quoteRide(ride, futureContext);
    if (future) {
      futureFare = future.fare;
    }
  }

  const delta = Number((futureFare - current.fare).toFixed(2));
  let direction = 'remain stable';
  if (delta >= STABLE_RUPEES) direction = 'increase';
  else if (delta <= -STABLE_RUPEES) direction = 'decrease';

  const savings = Math.max(0, Number((-delta).toFixed(2)));
  let book_vs_wait;
  if (savings >= WAIT_SAVINGS_RUPEES) {
    book_vs_wait = `Waiting may reduce the estimated fare by approximately ₹${Math.round(savings)}.`;
  } else {
    book_vs_wait =
      'Booking now is reasonable; no significant fare reduction is predicted.';
  }

  return {
    current_fare: current.fare,
    predicted_fare: futureFare,
    delta,
    direction,
    book_vs_wait,
    disclaimer:
      "These are predictions based on RideWise's synthetic Chennai model, not live Uber/Ola/Rapido market forecasts.",
  };
}

module.exports = { estimateFareTrend, STABLE_RUPEES, WAIT_SAVINGS_RUPEES };
