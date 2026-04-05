const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'threat_intel.sqlite');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS enrichments (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      indicator    TEXT NOT NULL,
      type         TEXT NOT NULL,
      verdict      TEXT NOT NULL,
      threat_score INTEGER DEFAULT 0,
      result_json  TEXT NOT NULL,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_indicator ON enrichments(indicator);
    CREATE INDEX IF NOT EXISTS idx_created_at ON enrichments(created_at DESC);
  `);
}

module.exports = { getDb };
