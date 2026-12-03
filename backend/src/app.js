const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const env = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const resumeRoutes = require('./routes/resumeRoutes');

const app = express();

// Render and other reverse proxies forward client IP via X-Forwarded-For
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please wait a moment and try again.',
  },
});

app.use('/api', apiLimiter);

app.get('/', (_req, res) => {
  res.json({
    success: true,
    service: 'Smart Resume Analyzer API',
    health: '/api/health',
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    service: 'Smart Resume Analyzer API',
    aiConfigured: Boolean(env.geminiApiKey),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: `File is too large. Maximum allowed PDF size is ${env.maxFileSizeMb} MB.`,
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload error.',
    });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('Server error:', err);
  }
  return res.status(statusCode).json({
    success: false,
    message: err.message || 'An unexpected server error occurred.',
  });
});

module.exports = app;
