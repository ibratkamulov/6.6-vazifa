const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');

// ── GET /api/lists?board_id=1 ────────────────────────────────
// Boardga tegishli barcha ro'yxatlar
router.get('/', async (req, res) => {
  const { board_id } = req.query;
  try {
    let query = 'SELECT * FROM lists';
    let params = [];
    if (board_id) {
      query += ' WHERE board_id = $1';
      params = [board_id];
    }
    query += ' ORDER BY created_at';
    const { rows } = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/lists/:id ───────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM lists WHERE id = $1', [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, error: "Ro'yxat topilmadi" });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/lists ──────────────────────────────────────────
router.post('/', async (req, res) => {
  const { board_id, name } = req.body;
  if (!board_id || !name)
    return res.status(400).json({ success: false, error: 'board_id va name majburiy' });
  try {
    const { rows } = await pool.query(
      'INSERT INTO lists (board_id, name) VALUES ($1, $2) RETURNING *',
      [board_id, name]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── PUT /api/lists/:id ───────────────────────────────────────
router.put('/:id', async (req, res) => {
  const { name } = req.body;
  try {
    const { rows } = await pool.query(
      'UPDATE lists SET name = $1 WHERE id = $2 RETURNING *', [name, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, error: "Ro'yxat topilmadi" });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── DELETE /api/lists/:id ────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'DELETE FROM lists WHERE id = $1 RETURNING *', [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, error: "Ro'yxat topilmadi" });
    res.json({ success: true, message: "Ro'yxat o'chirildi", data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/lists/:id/task-count ───────────────────────────
// 5. Har bir ro'yxatdagi vazifalar soni
router.get('/:id/task-count', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT COUNT(*) AS vazifalar_soni FROM tasks WHERE list_id = $1',
      [req.params.id]
    );
    res.json({ success: true, list_id: +req.params.id, vazifalar_soni: +rows[0].vazifalar_soni });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
