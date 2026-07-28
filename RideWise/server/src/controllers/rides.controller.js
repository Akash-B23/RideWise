const { pool } = require('../config/db');
const ridesService = require('../services/rides.service');
const rideSearchModel = require('../models/rideSearch.model');
const rideResultModel = require('../models/rideResult.model');

/** User-facing fare/eta are predicted when available (3A). */
function formatRide(ride) {
  const fare =
    ride.predicted_fare !== null && ride.predicted_fare !== undefined
      ? ride.predicted_fare
      : ride.fare;
  const eta =
    ride.predicted_eta !== null && ride.predicted_eta !== undefined
      ? ride.predicted_eta
      : ride.eta;

  return {
    id: ride.id,
    provider: ride.provider,
    fare,
    eta,
    rating: ride.rating,
    availability: ride.availability,
    vehicle_type: ride.vehicle_type,
    recommendation_score: ride.recommendation_score,
    predicted_fare: ride.predicted_fare ?? null,
    predicted_eta: ride.predicted_eta ?? null,
    recommended: false,
  };
}

async function searchRides(req, res) {
  const { pickup, destination, preference } = req.body;
  const userId = req.body.user_id !== undefined ? Number(req.body.user_id) : 1;

  const scoredRides = await ridesService.searchRides(pickup, destination, preference);

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const search = await rideSearchModel.create(
      { userId, pickup, destination, preference },
      client
    );

    const savedResults = await rideResultModel.createMany(search.id, scoredRides, client);

    await client.query('COMMIT');

    const rides = savedResults
      .map((savedRide) => formatRide(savedRide))
      .sort((a, b) => b.recommendation_score - a.recommendation_score);

    if (rides.length > 0) {
      rides[0].recommended = true;
    }

    const recommendation = rides[0] || null;

    res.status(201).json({
      data: {
        search_id: search.id,
        pickup: search.pickup,
        destination: search.destination,
        preference: search.preference,
        rides,
        recommendation,
      },
    });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { searchRides };
