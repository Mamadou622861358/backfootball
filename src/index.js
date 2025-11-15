const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
// Rate limit only for /api, and use higher limits in dev to avoid 429 during parallel homepage fetches
const isProd = process.env.NODE_ENV === 'production';
const apiLimiter = rateLimit({
  windowMs: isProd ? (15 * 60 * 1000) : (60 * 1000),
  max: isProd ? 1000 : 500, // generous in dev
  standardHeaders: true,
  legacyHeaders: false
});

// static files for uploaded avatars
const uploadsDir = path.resolve(__dirname, '../uploads');
app.use('/uploads', (req, res, next) => {
  // Allow loading images from a different origin (e.g., Vite dev server 5173)
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(uploadsDir));

const PORT = process.env.PORT || 4000;

// routes
const articlesRouter = require('./routes/articles');
const adminRouter = require('./routes/admin');
app.use('/api', apiLimiter);
app.get('/api/health', (req, res) => res.json({status: 'ok'}));
app.use('/api/articles', articlesRouter);
app.use('/api/admin', adminRouter);

// error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({error: 'internal_server_error'});
});
async function start(){
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/footballplus';
  await mongoose.connect(uri);
  app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
}

if (require.main === module) {
  start().catch(err => { console.error(err); process.exit(1); });
}

module.exports = app;
