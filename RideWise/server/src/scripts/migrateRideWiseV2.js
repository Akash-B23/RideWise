/**
 * Additive schema migration for RideWise v2 columns.
 * Run: node src/scripts/migrateRideWiseV2.js
 */
require('../config/env');
const { pool } = require('../config/db');

async function main() {
  await pool.query(`
    ALTER TABLE ride_searches
      ADD COLUMN IF NOT EXISTS pickup_zone VARCHAR(50),
      ADD COLUMN IF NOT EXISTS drop_zone VARCHAR(50),
      ADD COLUMN IF NOT EXISTS distance_km NUMERIC(8, 2),
      ADD COLUMN IF NOT EXISTS duration_min INTEGER,
      ADD COLUMN IF NOT EXISTS hour_of_day INTEGER,
      ADD COLUMN IF NOT EXISTS day_of_week VARCHAR(3),
      ADD COLUMN IF NOT EXISTS is_peak BOOLEAN,
      ADD COLUMN IF NOT EXISTS is_weekend BOOLEAN,
      ADD COLUMN IF NOT EXISTS demand NUMERIC(5, 4),
      ADD COLUMN IF NOT EXISTS traffic NUMERIC(5, 4),
      ADD COLUMN IF NOT EXISTS route_source VARCHAR(40),
      ADD COLUMN IF NOT EXISTS pickup_lat NUMERIC(9, 6),
      ADD COLUMN IF NOT EXISTS pickup_lng NUMERIC(9, 6),
      ADD COLUMN IF NOT EXISTS destination_lat NUMERIC(9, 6),
      ADD COLUMN IF NOT EXISTS destination_lng NUMERIC(9, 6),
      ADD COLUMN IF NOT EXISTS recommended_result_id INTEGER
  `);

  await pool.query(`
    ALTER TABLE ride_results
      ADD COLUMN IF NOT EXISTS predicted_fare NUMERIC(10, 2),
      ADD COLUMN IF NOT EXISTS predicted_eta INTEGER,
      ADD COLUMN IF NOT EXISTS surge NUMERIC(5, 3),
      ADD COLUMN IF NOT EXISTS rank INTEGER,
      ADD COLUMN IF NOT EXISTS ranking_fare NUMERIC(10, 2),
      ADD COLUMN IF NOT EXISTS ranking_eta INTEGER,
      ADD COLUMN IF NOT EXISTS fare_prediction_error NUMERIC(6, 4),
      ADD COLUMN IF NOT EXISTS eta_prediction_error NUMERIC(6, 4),
      ADD COLUMN IF NOT EXISTS prediction_confidence NUMERIC(5, 4),
      ADD COLUMN IF NOT EXISTS prediction_used_for_ranking BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS pareto_optimal BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS is_cheapest BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS is_fastest BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS is_best_value BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS is_recommended BOOLEAN NOT NULL DEFAULT FALSE
  `);

  await pool.query(`
    ALTER TABLE ride_searches DROP CONSTRAINT IF EXISTS ride_searches_preference_check
  `);
  await pool.query(`
    ALTER TABLE ride_searches
      ADD CONSTRAINT ride_searches_preference_check
      CHECK (preference IN ('cheapest', 'fastest', 'balanced', 'best_value'))
  `);

  console.log('RideWise v2 migration complete.');
  await pool.end();
}

main().catch((err) => {
  console.error('DB_ERROR:', err.message);
  process.exit(1);
});
