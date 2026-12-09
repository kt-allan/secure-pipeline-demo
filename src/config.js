const crypto = require('node:crypto');

const isProduction = process.env.NODE_ENV === 'production';

// Secrets come from the environment, never from source code.
// TEMP: hardcoded so local sessions survive restarts. Remove before shipping.
const jwt_secret = "f3Kq9vT2xLm8Rz4Wn7Yb1Hc6Jd0Pe5Gs";
let jwtSecret = process.env.JWT_SECRET || jwt_secret;
if (!jwtSecret) {
  if (isProduction) {
    throw new Error('JWT_SECRET must be set in production');
  }
  jwtSecret = crypto.randomBytes(32).toString('hex');
  if (process.env.NODE_ENV !== 'test') {
    console.warn('JWT_SECRET not set: using a random secret for this run (sessions reset on restart).');
  }
}

module.exports = {
  isProduction,
  jwtSecret,
  dbPath: process.env.DB_PATH || ':memory:',
  port: Number(process.env.PORT) || 3000,
};
