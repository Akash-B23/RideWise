const path = require('path');
const fs = require('fs');
const { buildQuotes } = require('../services/providers/pricing');
const { PROVIDER_PRICING } = require('../services/providers/pricing.config');
const { buildZoneContext } = require('../services/zoneContext');
const { scoreRides, annotateRideRoles, rankingFare, rankingEta } = require('../recommendation/scoring');
const { tagPareto, isDominated } = require('../recommendation/pareto');
const { blendWeights } = require('../recommendation/personalization');

const ZONES = [
  'anna_nagar',
  't_nagar',
  'adyar',
  'velachery',
  'omr',
  'airport',
  'egmore',
  'porur',
  'tambaram',
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const CATALOGS = {
  uber: [
    { vehicle_type: 'Go', rating: 4.7 },
    { vehicle_type: 'Premier', rating: 4.8 },
    { vehicle_type: 'Auto', rating: 4.5 },
  ],
  ola: [
    { vehicle_type: 'Mini', rating: 4.4 },
    { vehicle_type: 'Sedan', rating: 4.5 },
    { vehicle_type: 'Bike', rating: 4.2 },
  ],
  rapido: [
    { vehicle_type: 'Bike', rating: 4.6 },
    { vehicle_type: 'Auto', rating: 4.4 },
    { vehicle_type: 'Cab', rating: 4.7 },
  ],
};

function scenarioRides(pickup, drop, hour, day, distanceKm, durationMin) {
  const zone = buildZoneContext(pickup, drop, hour, day);
  const context = {
    distanceKm,
    durationMin,
    ...zone,
  };
  return Object.keys(PROVIDER_PRICING).flatMap((provider) =>
    buildQuotes(provider, CATALOGS[provider], context)
  );
}

function pick(rides, fn) {
  const available = rides.filter((ride) => ride.availability);
  const pool = available.length ? available : rides;
  return pool.reduce(fn);
}

function cheapestPick(rides) {
  return pick(rides, (best, ride) => (rankingFare(ride) < rankingFare(best) ? ride : best));
}

function fastestPick(rides) {
  return pick(rides, (best, ride) => (rankingEta(ride) < rankingEta(best) ? ride : best));
}

function highestRatedPick(rides) {
  return pick(rides, (best, ride) => (Number(ride.rating) > Number(best.rating) ? ride : best));
}

function metricsForPicks(picks) {
  const n = picks.length || 1;
  const avgFare = picks.reduce((sum, ride) => sum + rankingFare(ride), 0) / n;
  const avgEta = picks.reduce((sum, ride) => sum + rankingEta(ride), 0) / n;
  const dominated = picks.filter((ride, index) =>
    isDominated(ride, picks[index].all || [])
  );
  return {
    average_fare: Number(avgFare.toFixed(2)),
    average_eta: Number(avgEta.toFixed(2)),
    cost_time_product: Number((avgFare * avgEta).toFixed(2)),
  };
}

function summarizeMethod(name, scenarios, picker) {
  const picks = scenarios.map((scenario) => {
    const ride = picker(scenario.rides, scenario);
    return { ...ride, all: scenario.rides };
  });
  const dominatedShare =
    picks.filter((ride) => isDominated(ride, ride.all)).length / picks.length;
  const fareConsistency =
    new Set(picks.map((ride) => `${ride.provider}-${ride.vehicle_type}`)).size / picks.length;

  return {
    method: name,
    ...metricsForPicks(picks),
    dominated_recommendation_pct: Number((dominatedShare * 100).toFixed(2)),
    uniqueness: Number(fareConsistency.toFixed(3)),
  };
}

function ridewisePicker(preference, history) {
  return (rides) => {
    const personalization = blendWeights(preference, history);
    const scored = annotateRideRoles(
      tagPareto(scoreRides(rides, preference, { weights: personalization.weights }))
    );
    return scored.find((ride) => ride.recommended) || scored[0];
  };
}

function ablationPicker(weightOverrides) {
  return (rides) => {
    const scored = scoreRides(rides, 'balanced', { weights: weightOverrides });
    return scored.find((ride) => ride.recommended) || scored[0];
  };
}

function buildScenarios() {
  const scenarios = [];
  let distance = 5;
  ZONES.forEach((pickup, i) => {
    ZONES.forEach((drop, j) => {
      if (pickup === drop) return;
      if ((i + j) % 3 !== 0) return;
      const hour = [9, 14, 18, 22][(i + j) % 4];
      const day = DAYS[(i + j) % 7];
      distance = 4 + ((i * 3 + j) % 12);
      const durationMin = Math.round(distance * 3.2);
      const rides = scenarioRides(pickup, drop, hour, day, distance, durationMin);
      scenarios.push({ pickup, drop, hour, day, rides });
    });
  });
  return scenarios;
}

function runEvaluation() {
  const scenarios = buildScenarios();
  const history = scenarios.slice(0, 8).map((scenario) => {
    const cheap = cheapestPick(scenario.rides);
    const fast = fastestPick(scenario.rides);
    return {
      recommended: { fare: cheap.fare, eta: cheap.eta, provider: cheap.provider },
      cheapestFare: cheap.fare,
      fastestEta: fast.eta,
    };
  });

  const baselines = [
    summarizeMethod('cheapest_baseline', scenarios, cheapestPick),
    summarizeMethod('fastest_baseline', scenarios, fastestPick),
    summarizeMethod('highest_rated_baseline', scenarios, highestRatedPick),
    summarizeMethod('ridewise_balanced', scenarios, ridewisePicker('balanced', [])),
    summarizeMethod('ridewise_best_value', scenarios, ridewisePicker('best_value', [])),
    summarizeMethod('ridewise_personalized', scenarios, ridewisePicker('balanced', history)),
  ];

  const ablation = [
    summarizeMethod(
      'fare_eta',
      scenarios,
      ablationPicker({ fare: 0.5, eta: 0.5, rating: 0, availability: 0 })
    ),
    summarizeMethod(
      'fare_eta_rating',
      scenarios,
      ablationPicker({ fare: 0.4, eta: 0.4, rating: 0.2, availability: 0 })
    ),
    summarizeMethod(
      'fare_eta_rating_availability',
      scenarios,
      ablationPicker({ fare: 0.35, eta: 0.35, rating: 0.15, availability: 0.15 })
    ),
    summarizeMethod('all_factors_personalization', scenarios, ridewisePicker('balanced', history)),
  ];

  return {
    generated_at: new Date().toISOString(),
    scenario_count: scenarios.length,
    baselines,
    ablation,
    notes:
      'Synthetic Chennai scenarios using RideWise deterministic pricing. Not live provider data.',
  };
}

function writeResults() {
  const results = runEvaluation();
  const outPath = path.join(__dirname, 'results.json');
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  return { results, outPath };
}

module.exports = { runEvaluation, writeResults, buildScenarios };

if (require.main === module) {
  const { outPath, results } = writeResults();
  console.log(`Wrote ${results.scenario_count} scenarios to ${outPath}`);
}
