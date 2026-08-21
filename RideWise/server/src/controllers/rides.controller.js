const { pool } = require('../config/db');
const ridesService = require('../services/rides.service');
const rideSearchModel = require('../models/rideSearch.model');
const rideResultModel = require('../models/rideResult.model');
const { formatRide, formatRideList } = require('../utils/formatRide');

async function searchRides(req, res) {
  const { pickup, destination, preference } = req.body;
  const userId = req.body.user_id !== undefined ? Number(req.body.user_id) : 1;

  const result = await ridesService.searchRides(pickup, destination, preference, {
    userId,
  });

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const search = await rideSearchModel.create(
      { userId, pickup, destination, preference, route: result.route },
      client
    );

    const savedResults = await rideResultModel.createMany(search.id, result.rides, client);
    const recommendedRow = savedResults.find((ride) => ride.is_recommended) || savedResults[0];
    if (recommendedRow) {
      await rideSearchModel.setRecommendedResultId(search.id, recommendedRow.id, client);
    }

    await client.query('COMMIT');

    const rides = formatRideList(savedResults);
    const recommendation = rides.find((ride) => ride.recommended) || rides[0] || null;
    const alternatives = ridesService.pickAlternatives(rides);

    res.status(201).json({
      data: {
        search_id: search.id,
        pickup: search.pickup,
        destination: search.destination,
        preference: search.preference,
        pickup_zone: result.route.pickup_zone,
        drop_zone: result.route.drop_zone,
        distance_km: result.route.distance_km ?? result.route.distanceKm,
        duration_min: result.route.duration_min ?? result.route.durationMin,
        pickup_coords: result.route.pickup_coords ?? result.route.pickupCoords,
        destination_coords: result.route.destination_coords ?? result.route.destinationCoords,
        is_peak: result.route.is_peak,
        is_weekend: result.route.is_weekend,
        demand: result.route.demand,
        traffic: result.route.traffic,
        rides,
        recommendation,
        explanation: result.explanation,
        recommendation_confidence: result.recommendation_confidence,
        fare_trend: result.fare_trend,
        book_vs_wait: result.book_vs_wait,
        alternatives: {
          cheapest: formatRide(alternatives.cheapest),
          fastest: formatRide(alternatives.fastest),
          best_value: formatRide(alternatives.best_value),
        },
        pareto: formatRideList(result.pareto),
        personalization: result.personalization,
      },
    });
  } catch (err) {
    await client.query('ROLLBACK');
    if (!err.status) {
      err.status = 503;
      err.code = err.code || 'DATABASE_ERROR';
      err.message = 'Could not save this search. Please try again.';
    }
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { searchRides };
