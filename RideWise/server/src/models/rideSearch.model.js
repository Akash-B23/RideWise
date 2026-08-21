const { pool } = require('../config/db');

function toNumber(value) {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function mapSearchRow(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    pickup: row.pickup,
    destination: row.destination,
    preference: row.preference,
    pickup_zone: row.pickup_zone || null,
    drop_zone: row.drop_zone || null,
    distance_km: toNumber(row.distance_km),
    duration_min: toNumber(row.duration_min),
    hour_of_day: toNumber(row.hour_of_day),
    day_of_week: row.day_of_week || null,
    is_peak: row.is_peak ?? null,
    is_weekend: row.is_weekend ?? null,
    demand: toNumber(row.demand),
    traffic: toNumber(row.traffic),
    route_source: row.route_source || null,
    pickup_coords:
      row.pickup_lat != null && row.pickup_lng != null
        ? { lat: Number(row.pickup_lat), lng: Number(row.pickup_lng) }
        : null,
    destination_coords:
      row.destination_lat != null && row.destination_lng != null
        ? { lat: Number(row.destination_lat), lng: Number(row.destination_lng) }
        : null,
    recommended_result_id: row.recommended_result_id || null,
    created_at: row.created_at,
  };
}

async function create({ userId, pickup, destination, preference, route }, client = pool) {
  const pickupCoords = route?.pickup_coords || route?.pickupCoords || {};
  const destCoords = route?.destination_coords || route?.destinationCoords || {};

  const result = await client.query(
    `INSERT INTO ride_searches (
       user_id, pickup, destination, preference,
       pickup_zone, drop_zone, distance_km, duration_min,
       hour_of_day, day_of_week, is_peak, is_weekend,
       demand, traffic, route_source,
       pickup_lat, pickup_lng, destination_lat, destination_lng
     )
     VALUES (
       $1, $2, $3, $4,
       $5, $6, $7, $8,
       $9, $10, $11, $12,
       $13, $14, $15,
       $16, $17, $18, $19
     )
     RETURNING *`,
    [
      userId,
      pickup.trim(),
      destination.trim(),
      preference,
      route?.pickup_zone || null,
      route?.drop_zone || null,
      route?.distance_km ?? route?.distanceKm ?? null,
      route?.duration_min ?? route?.durationMin ?? null,
      route?.hour_of_day ?? null,
      route?.day_of_week || null,
      route?.is_peak ?? null,
      route?.is_weekend ?? null,
      route?.demand ?? null,
      route?.traffic ?? null,
      route?.source || route?.route_source || null,
      pickupCoords.lat ?? null,
      pickupCoords.lng ?? null,
      destCoords.lat ?? null,
      destCoords.lng ?? null,
    ]
  );

  return mapSearchRow(result.rows[0]);
}

async function setRecommendedResultId(searchId, resultId, client = pool) {
  const result = await client.query(
    `UPDATE ride_searches
     SET recommended_result_id = $2
     WHERE id = $1
     RETURNING *`,
    [searchId, resultId]
  );
  return result.rows[0] ? mapSearchRow(result.rows[0]) : null;
}

async function findAll({ userId } = {}) {
  const params = [];
  let whereClause = '';

  if (userId !== undefined) {
    params.push(userId);
    whereClause = 'WHERE user_id = $1';
  }

  const result = await pool.query(
    `SELECT *
     FROM ride_searches
     ${whereClause}
     ORDER BY created_at DESC`,
    params
  );

  return result.rows.map(mapSearchRow);
}

async function findById(id) {
  const result = await pool.query('SELECT * FROM ride_searches WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    return null;
  }

  return mapSearchRow(result.rows[0]);
}

module.exports = { create, findAll, findById, setRecommendedResultId, mapSearchRow };
