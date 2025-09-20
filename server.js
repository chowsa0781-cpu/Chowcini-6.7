require('dotenv').config();
const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const { sendEmail } = require('./utils/sendEmail');

const APP_ROOT = __dirname;
const DB_PATH = process.env.DATABASE_PATH || path.join(APP_ROOT, 'chowcini.db');
const PORT = process.env.PORT || 3000;

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Serve static frontend
app.use(express.static(path.join(APP_ROOT, 'public')));

// Routes
app.use('/dashboard', require('./routes/dashboard'));
app.use('/vip', require('./routes/vip'));
app.use('/admin', require('./routes/admin'));

// API: SQLite connection
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) console.warn('SQLite warning:', err.message);
  else console.log('SQLite DB opened at', DB_PATH);
});

app.get('/api/tips/latest', (req, res) => {
  db.all('SELECT id,title,body,track,odds,created_at FROM tips ORDER BY created_at DESC LIMIT 20', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Health check
app.get('/health', (req, res) => res.json({ uptime: process.uptime() }));

app.listen(PORT, () => console.log(`Chowcini v6.7 running on port ${PORT}`));