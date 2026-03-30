const express = require('express');
const router  = express.Router();
const pool    = require('../db/pool');

// ── GET /api/tasks ───────────────────────────────────────────
// 6. Filtrlash va qidiruv:
//    ?status=Pending
//    ?title=login
//    ?list_id=1
//    Kombinatsiya ham mumkin: ?status=Pending&title=api
router.get('/', async (req, res) => {
  const { status, title, list_id } = req.query;
  const conditions = [];
  const params     = [];

  if (list_id) {
    params.push(list_id);
    conditions.push(`list_id = $${params.length}`);
  }
  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }
  if (title) {
    params.push(`%${title}%`);
    conditions.push(`title ILIKE $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  try {
    const { rows } = await pool.query(
      `SELECT * FROM tasks ${where} ORDER BY created_at DESC`, params
    );
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/tasks/:id ───────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM tasks WHERE id = $1', [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, error: 'Vazifa topilmadi' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/tasks ──────────────────────────────────────────
// 2. Vazifa qo'shish
router.post('/', async (req, res) => {
  const { list_id, title, description, status = 'Pending' } = req.body;
  if (!list_id || !title)
    return res.status(400).json({ success: false, error: 'list_id va title majburiy' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO tasks (list_id, title, description, status)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [list_id, title, description, status]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── PUT /api/tasks/:id ───────────────────────────────────────
// 3. Vazifani yangilash (status, title, description)
router.put('/:id', async (req, res) => {
  const { title, description, status } = req.body;
  try {
    const { rows: current } = await pool.query(
      'SELECT * FROM tasks WHERE id = $1', [req.params.id]
    );
    if (!current.length)
      return res.status(404).json({ success: false, error: 'Vazifa topilmadi' });

    const updated = {
      title:       title       ?? current[0].title,
      description: description ?? current[0].description,
      status:      status      ?? current[0].status,
    };

    const { rows } = await pool.query(
      `UPDATE tasks
       SET title = $1, description = $2, status = $3
       WHERE id = $4
       RETURNING *`,
      [updated.title, updated.description, updated.status, req.params.id]
    );
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── DELETE /api/tasks/:id ────────────────────────────────────
// 4. Vazifani o'chirish
router.delete('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'DELETE FROM tasks WHERE id = $1 RETURNING *', [req.params.id]
    );
    if (!rows.length)
      return res.status(404).json({ success: false, error: 'Vazifa topilmadi' });
    res.json({ success: true, message: "Vazifa o'chirildi", data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
