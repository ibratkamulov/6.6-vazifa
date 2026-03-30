require('dotenv').config();
const express = require('express');

const boardsRouter = require('./routes/boards');
const listsRouter  = require('./routes/lists');
const tasksRouter  = require('./routes/tasks');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ── Routes ───────────────────────────────────────────────────
app.use('/api/boards', boardsRouter);
app.use('/api/lists',  listsRouter);
app.use('/api/tasks',  tasksRouter);

// ── Health check ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: '🗂️  TaskBoard API ishlayapti!',
    endpoints: {
      boards : '/api/boards',
      lists  : '/api/lists',
      tasks  : '/api/tasks',
    }
  });
});

// ── 404 ──────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint topilmadi' });
});

app.listen(PORT, () => {
  console.log(`✅  Server ishga tushdi: http://localhost:${PORT}`);
});
