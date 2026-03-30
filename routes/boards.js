const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');

// ── GET /api/boards ─────────────────────────────────────────
// 1. Barcha boardlarni ro'yxat shaklida olish
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM boards ORDER BY created_at DESC'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/boards/:id ──────────────────────────────────────
// Bitta board
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM boards WHERE id = $1', [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, error: 'Board topilmadi' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/boards ─────────────────────────────────────────
// Yangi board yaratish
router.post('/', async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ success: false, error: 'name majburiy' });
  try {
    const { rows } = await pool.query(
      'INSERT INTO boards (name) VALUES ($1) RETURNING *', [name]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── PUT /api/boards/:id ──────────────────────────────────────
// Boardni yangilash
router.put('/:id', async (req, res) => {
  const { name } = req.body;
  try {
    const { rows } = await pool.query(
      'UPDATE boards SET name = $1 WHERE id = $2 RETURNING *', [name, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, error: 'Board topilmadi' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── DELETE /api/boards/:id ───────────────────────────────────
// Boardni o'chirish
router.delete('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'DELETE FROM boards WHERE id = $1 RETURNING *', [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, error: 'Board topilmadi' });
    res.json({ success: true, message: "Board o'chirildi", data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/boards/:id/stats ────────────────────────────────
// 7. Har bir boarddagi vazifalar statistikasi
router.get('/:id/stats', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        COUNT(*)                                          AS jami,
        COUNT(*) FILTER (WHERE t.status = 'Pending')     AS pending,
        COUNT(*) FILTER (WHERE t.status = 'In Progress') AS in_progress,
        COUNT(*) FILTER (WHERE t.status = 'Done')        AS done,
        ROUND(
          COUNT(*) FILTER (WHERE t.status = 'Done')::NUMERIC
          / NULLIF(COUNT(*), 0) * 100, 1
        )                                                 AS done_foiz,
        ROUND(
          COUNT(*) FILTER (WHERE t.status = 'In Progress')::NUMERIC
          / NULLIF(COUNT(*), 0) * 100, 1
        )                                                 AS in_progress_foiz,
        ROUND(
          COUNT(*) FILTER (WHERE t.status = 'Pending')::NUMERIC
          / NULLIF(COUNT(*), 0) * 100, 1
        )                                                 AS pending_foiz
      FROM lists l
      JOIN tasks t ON t.list_id = l.id
      WHERE l.board_id = $1
    `, [req.params.id]);
    res.json({ success: true, board_id: +req.params.id, stats: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
