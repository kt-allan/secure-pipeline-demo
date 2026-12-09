// Node's built-in SQLite driver (Node 22.13+): no native build step, nothing to download.
const { DatabaseSync } = require('node:sqlite');

function createDb(path) {
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY,
      email         TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      id      INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      item    TEXT NOT NULL,
      status  TEXT NOT NULL DEFAULT 'placed'
    );
  `);
  return db;
}

module.exports = { createDb };
