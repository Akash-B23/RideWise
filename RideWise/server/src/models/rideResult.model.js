const { pool } = require('../config/db');

function toNumber(value) {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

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
    predicted_fare: toNumber(row.predicted_fare),
    predicted_eta: row.predicted_eta ?? null,
    surge: toNumber(row.surge),
    rank: row.rank ?? null,
    ranking_fare: toNumber(row.ranking_fare) ?? Number(row.fare),
    ranking_eta: row.ranking_eta ?? row.eta,
    fare_prediction_error: toNumber(row.fare_prediction_error),
    eta_prediction_error: toNumber(row.eta_prediction_error),
    prediction_confidence: toNumber(row.prediction_confidence),
    prediction_used_for_ranking: Boolean(row.prediction_used_for_ranking),
    pareto_optimal: Boolean(row.pareto_optimal),
    is_cheapest: Boolean(row.is_cheapest),
    is_fastest: Boolean(row.is_fastest),
    is_best_value: Boolean(row.is_best_value),
    is_recommended: Boolean(row.is_recommended),
    recommended: Boolean(row.is_recommended),
    created_at: row.created_at,
  };
}

async function createMany(searchId, rides, client = pool) {
  if (!rides.length) {
    return [];
  }

  const values = [];
  const placeholders = [];
  const cols = 23;

  rides.forEach((ride, index) => {
    const offset = index * cols;
    const slots = Array.from({ length: cols }, (_, i) => `$${offset + i + 1}`);
    placeholders.push(`(${slots.join(', ')})`);
    values.push(
      searchId,
      ride.provider,
      ride.fare,
      ride.eta,
      ride.rating,
      ride.availability,
      ride.vehicle_type,
      ride.recommendation_score,
      ride.predicted_fare ?? null,
      ride.predicted_eta ?? null,
      ride.surge ?? null,
      ride.rank ?? index + 1,
      ride.ranking_fare ?? ride.fare,
      ride.ranking_eta ?? ride.eta,
      ride.fare_prediction_error ?? null,
      ride.eta_prediction_error ?? null,
      ride.prediction_confidence ?? null,
      Boolean(ride.prediction_used_for_ranking),
      Boolean(ride.pareto_optimal),
      Boolean(ride.is_cheapest),
      Boolean(ride.is_fastest),
      Boolean(ride.is_best_value),
      Boolean(ride.recommended || ride.is_recommended)
    );
  });

  const result = await client.query(
    `INSERT INTO ride_results (
       search_id, provider, fare, eta, rating, availability, vehicle_type,
       recommendation_score, predicted_fare, predicted_eta,
       surge, rank, ranking_fare, ranking_eta,
       fare_prediction_error, eta_prediction_error, prediction_confidence,
       prediction_used_for_ranking, pareto_optimal,
       is_cheapest, is_fastest, is_best_value, is_recommended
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
     ORDER BY rank ASC NULLS LAST, recommendation_score DESC`,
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
     ORDER BY search_id, rank ASC NULLS LAST, recommendation_score DESC`,
    [searchIds]
  );

  return result.rows.map(mapResultRow);
}

module.exports = { createMany, findBySearchId, findBySearchIds, mapResultRow };
