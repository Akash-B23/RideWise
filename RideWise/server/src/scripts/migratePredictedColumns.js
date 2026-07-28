/**
 * Additive schema migration for local DBs that already exist.
 * Run: node src/scripts/migratePredictedColumns.js
 */
require('../config/env');
const { pool } = require('../config/db');

async function main() {
  await pool.query(`
    ALTER TABLE ride_results
    ADD COLUMN IF NOT EXISTS predicted_fare NUMERIC(10, 2)
  `);
  await pool.query(`
    ALTER TABLE ride_results
    ADD COLUMN IF NOT EXISTS predicted_eta INTEGER
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS historical_rides (
      id            SERIAL PRIMARY KEY,
      provider      VARCHAR(50) NOT NULL,
      pickup_zone   VARCHAR(100) NOT NULL,
      drop_zone     VARCHAR(100) NOT NULL,
      distance_km   NUMERIC(8, 2) NOT NULL,
      hour_of_day   INTEGER NOT NULL CHECK (hour_of_day BETWEEN 0 AND 23),
      day_of_week   VARCHAR(3) NOT NULL,
      actual_fare   NUMERIC(10, 2) NOT NULL,
      actual_eta    INTEGER NOT NULL,
      created_at    TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  const cols = await pool.query(`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_name = 'ride_results'
    ORDER BY ordinal_position
  `);
  console.log(
    'ride_results columns:',
    cols.rows.map((row) => row.column_name).join(', ')
  );

  const tables = await pool.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
    ORDER BY table_name
  `);
  console.log(
    'tables:',
    tables.rows.map((row) => row.table_name).join(', ')
  );

  await pool.end();
  console.log('Migration complete.');
}

main().catch((err) => {
  console.error('DB_ERROR:', err.message);
  process.exit(1);
});
