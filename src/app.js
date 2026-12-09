const express = require('express');
const cookieParser = require('cookie-parser');
const { authRoutes } = require('./routes/auth');
const { orderRoutes } = require('./routes/orders');

function createApp({ db }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  app.use('/auth', authRoutes(db));
  app.use('/orders', orderRoutes(db));

  app.use((req, res) => res.status(404).json({ error: 'Not found' }));

  // Fail closed: log the details, return nothing internal to the caller (OWASP A10:2025).
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal error' });
  });

  return app;
}

module.exports = { createApp };
