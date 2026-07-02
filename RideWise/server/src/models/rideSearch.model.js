const { pool } = require('../config/db');

function mapSearchRow(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    pickup: row.pickup,
    destination: row.destination,
    preference: row.preference,
    created_at: row.created_at,
  };
}

async function create({ userId, pickup, destination, preference }, client = pool) {
  const result = await client.query(
    `INSERT INTO ride_searches (user_id, pickup, destination, preference)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, pickup.trim(), destination.trim(), preference]
  );

  return mapSearchRow(result.rows[0]);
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

module.exports = { create, findAll, findById };
