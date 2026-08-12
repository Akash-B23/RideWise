const { pool } = require('../config/db');
const ridesService = require('../services/rides.service');
const rideSearchModel = require('../models/rideSearch.model');
const rideResultModel = require('../models/rideResult.model');

/** User-facing fare/eta are distance/duration-based provider quotes. */
function formatRide(ride) {
  return {
    id: ride.id,
    provider: ride.provider,
    fare: ride.fare,
    eta: ride.eta,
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

  const { rides: scoredRides, route } = await ridesService.searchRides(
    pickup,
    destination,
    preference
  );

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

    rides.forEach((ride) => {
      ride.recommended = false;
    });

    const recommendation =
      rides.find((ride) => ride.availability) || rides[0] || null;
    if (recommendation) {
      recommendation.recommended = true;
    }

    res.status(201).json({
      data: {
        search_id: search.id,
        pickup: search.pickup,
        destination: search.destination,
        preference: search.preference,
        pickup_zone: route.pickup_zone,
        drop_zone: route.drop_zone,
        distance_km: route.distance_km ?? route.distanceKm,
        duration_min: route.duration_min ?? route.durationMin,
        pickup_coords: route.pickup_coords ?? route.pickupCoords,
        destination_coords: route.destination_coords ?? route.destinationCoords,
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
