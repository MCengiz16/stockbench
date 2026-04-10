require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { getDb } = require('./db/init');
const logger = require('./utils/logger');

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  try {
    getDb().prepare('SELECT 1').get();
    res.json({ status: 'ok', db: 'connected' });
  } catch (e) {
    res.status(500).json({ status: 'error', db: e.message });
  }
});

// Routes
app.use('/api/parts', require('./routes/parts'));
app.use('/api/products', require('./routes/products'));
app.use('/api/boms', require('./routes/boms'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/builds', require('./routes/builds'));
app.use('/api/supplies', require('./routes/supplies'));
app.use('/api/dashboard', require('./routes/dashboard'));

// 404
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// Error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
  logger.info(`StockBench backend running on port ${PORT}`);
});
