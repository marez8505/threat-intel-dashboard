const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

// GET /api/history — last 50 enrichments
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT id, indicator, type, verdict, threat_score, created_at
      FROM enrichments
      ORDER BY created_at DESC
      LIMIT 50
    `).all();
    res.json(rows);
  } catch (err) {
    console.error('History fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch history.' });
  }
});

// GET /api/history/:id — get full result for a specific entry
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const row = db.prepare(`SELECT result_json FROM enrichments WHERE id = ?`).get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json({ ...JSON.parse(row.result_json), fromCache: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch entry.' });
  }
});

// DELETE /api/history — clear all history
router.delete('/', (req, res) => {
  try {
    const db = getDb();
    const info = db.prepare('DELETE FROM enrichments').run();
    res.json({ deleted: info.changes });
  } catch (err) {
    console.error('History clear error:', err);
    res.status(500).json({ error: 'Failed to clear history.' });
  }
});

module.exports = router;
