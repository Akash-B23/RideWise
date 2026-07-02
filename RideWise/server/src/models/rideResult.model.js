const { pool } = require('../config/db');

function mapResultRow(row) {
  return {
    id: row.id,
    search_id: row.search_id,
    provider: row.provider,
    fare: Number(row.fare),
    eta: row.eta,
    rating: Number(row.rating),
    availability: row.availability,
    vehicle_type: row.vehicle_type,
    recommendation_score: Number(row.recommendation_score),
    created_at: row.created_at,
  };
}

async function createMany(searchId, rides, client = pool) {
  if (!rides.length) {
    return [];
  }

  const values = [];
  const placeholders = [];

  rides.forEach((ride, index) => {
    const offset = index * 8;
    placeholders.push(
      `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, $${offset + 7}, $${offset + 8})`
    );
    values.push(
      searchId,
      ride.provider,
      ride.fare,
      ride.eta,
      ride.rating,
      ride.availability,
      ride.vehicle_type,
      ride.recommendation_score
    );
  });

  const result = await client.query(
    `INSERT INTO ride_results (
       search_id, provider, fare, eta, rating, availability, vehicle_type, recommendation_score
     )
     VALUES ${placeholders.join(', ')}
     RETURNING *`,
    values
  );

  return result.rows.map(mapResultRow);
}

async function findBySearchId(searchId) {
  const result = await pool.query(
    `SELECT *
     FROM ride_results
     WHERE search_id = $1
     ORDER BY recommendation_score DESC`,
    [searchId]
  );

  return result.rows.map(mapResultRow);
}

async function findBySearchIds(searchIds) {
  if (!searchIds.length) {
    return [];
  }

  const result = await pool.query(
    `SELECT *
     FROM ride_results
     WHERE search_id = ANY($1::int[])
     ORDER BY search_id, recommendation_score DESC`,
    [searchIds]
  );

  return result.rows.map(mapResultRow);
}

module.exports = { createMany, findBySearchId, findBySearchIds };
