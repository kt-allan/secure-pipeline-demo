const config = require('./config');
const { createDb } = require('./db');
const { createApp } = require('./app');

const app = createApp({ db: createDb(config.dbPath) });
app.listen(config.port, () => {
  console.log(`Listening on http://localhost:${config.port}`);
});
