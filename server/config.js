// The ONLY server module that reads process.env.
// It reads the environment once, converts the values and exports one frozen object.

const REQUIRED = ['MONGODB_URI'];

const missing = REQUIRED.filter((name) => !process.env[name] || process.env[name].trim() === '');
if (missing.length > 0) {
  console.error(`[config] Missing required environment variable(s): ${missing.join(', ')}`);
  console.error('[config] Copy .env.example to .env and fill in the values.');
  process.exit(1);
}

function toInteger(name, fallback, { min, max }) {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    console.error(`[config] ${name} must be an integer between ${min} and ${max} (got "${raw}")`);
    process.exit(1);
  }
  return value;
}

const nodeEnv = process.env.NODE_ENV?.trim() || 'development';

const config = Object.freeze({
  mongodbUri: process.env.MONGODB_URI.trim(),
  port: toInteger('PORT', 3000, { min: 1, max: 65535 }),
  nodeEnv,
  isProduction: nodeEnv === 'production',
  // How often server.js retries the first database connection (see README, Self-Study)
  dbConnectRetries: toInteger('DB_CONNECT_RETRIES', 10, { min: 1, max: 100 }),
  dbRetryDelayMs: toInteger('DB_RETRY_DELAY_MS', 3000, { min: 100, max: 60000 }),
});

export default config;
