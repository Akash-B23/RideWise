const { rankingFare, rankingEta } = require('./scoring');

/**
 * A ride is dominated if another is cheaper-or-equal and faster-or-equal
 * with at least one strict improvement (ranking fare/ETA).
 */
function isDominated(ride, rides) {
  const fare = rankingFare(ride);
  const eta = rankingEta(ride);

  return rides.some((other) => {
    if (other === ride) return false;
    if (ride.provider === other.provider && ride.vehicle_type === other.vehicle_type) {
      return false;
    }
    const otherFare = rankingFare(other);
    const otherEta = rankingEta(other);
    const weaklyBetter = otherFare <= fare && otherEta <= eta;
    const strictlyBetter = otherFare < fare || otherEta < eta;
    return weaklyBetter && strictlyBetter;
  });
}

function tagPareto(rides) {
  return (rides || []).map((ride) => ({
    ...ride,
    pareto_optimal: !isDominated(ride, rides),
  }));
}

function paretoRides(rides) {
  return (rides || []).filter((ride) => ride.pareto_optimal);
}

module.exports = { isDominated, tagPareto, paretoRides };
