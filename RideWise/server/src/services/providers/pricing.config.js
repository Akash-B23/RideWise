/**
 * Centralized provider + vehicle rate cards (₹). Synthetic Chennai model.
 */
const PROVIDER_PRICING = {
  uber: {
    minFare: 40,
    peakLift: 0.25,
    weekendLift: 0.1,
    nightLift: 0.08,
    demandCoeff: 0.35,
    surgeMin: 0.85,
    surgeMax: 1.4,
    vehicles: {
      Go: {
        base: 45,
        perKm: 14,
        perMin: 1.4,
        waitMin: 4,
        minAvailability: 0.32,
      },
      Premier: {
        base: 75,
        perKm: 20,
        perMin: 2.0,
        waitMin: 3,
        minAvailability: 0.34,
      },
      Auto: {
        base: 32,
        perKm: 12,
        perMin: 1.0,
        waitMin: 6,
        minAvailability: 0.38,
      },
    },
  },
  ola: {
    minFare: 35,
    peakLift: 0.22,
    weekendLift: 0.1,
    nightLift: 0.07,
    demandCoeff: 0.32,
    surgeMin: 0.85,
    surgeMax: 1.35,
    vehicles: {
      Mini: {
        base: 40,
        perKm: 13,
        perMin: 1.2,
        waitMin: 5,
        minAvailability: 0.34,
      },
      Sedan: {
        base: 60,
        perKm: 17,
        perMin: 1.6,
        waitMin: 4,
        minAvailability: 0.36,
      },
      Bike: {
        base: 22,
        perKm: 8,
        perMin: 0.7,
        waitMin: 7,
        minAvailability: 0.62,
      },
    },
  },
  rapido: {
    minFare: 30,
    peakLift: 0.28,
    weekendLift: 0.12,
    nightLift: 0.1,
    demandCoeff: 0.4,
    surgeMin: 0.9,
    surgeMax: 1.5,
    vehicles: {
      Bike: {
        base: 22,
        perKm: 8,
        perMin: 0.7,
        waitMin: 8,
        minAvailability: 0.4,
      },
      Auto: {
        base: 30,
        perKm: 11,
        perMin: 0.95,
        waitMin: 7,
        minAvailability: 0.36,
      },
      Cab: {
        base: 48,
        perKm: 15,
        perMin: 1.4,
        waitMin: 6,
        minAvailability: 0.38,
      },
    },
  },
};

module.exports = { PROVIDER_PRICING };
