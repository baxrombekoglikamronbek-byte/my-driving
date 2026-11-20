require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/auth');

const app = express();
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5500')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed'));
  }
}));
app.use(express.json({ limit: '20kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'my-driving-api' });
});
app.use('/api/auth', authRoutes);

app.use((_req, res) => res.status(404).json({ error: 'Topilmadi' }));
app.use((error, _req, res, _next) => {
  if (error.message === 'Origin is not allowed') {
    return res.status(403).json({ error: 'Bu sayt API bilan ishlashga ruxsatlanmagan' });
  }
  console.error(error);
  return res.status(500).json({ error: 'Ichki server xatosi' });
});

module.exports = app;
