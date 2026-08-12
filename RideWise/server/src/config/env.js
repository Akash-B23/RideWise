const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const REQUIRED_ENV_VARS = ['PORT', 'DATABASE_URL'];

function validateEnv() {
  const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }

  const port = Number(process.env.PORT);

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('PORT must be a positive integer');
  }
}

validateEnv();

const mlTimeoutMs = Number(process.env.ML_TIMEOUT_MS || 3000);

const env = {
  port: Number(process.env.PORT),
  databaseUrl: process.env.DATABASE_URL,
  mlServiceUrl: (process.env.ML_SERVICE_URL || 'http://localhost:8000').replace(
    /\/$/,
    ''
  ),
  mlTimeoutMs:
    Number.isInteger(mlTimeoutMs) && mlTimeoutMs > 0 ? mlTimeoutMs : 3000,
  orsApiKey: process.env.ORS_API_KEY || '',
};

module.exports = { env };
