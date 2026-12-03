const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const env = require('../config/env');

if (!fs.existsSync(env.uploadsDir)) {
  fs.mkdirSync(env.uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, env.uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueId = crypto.randomUUID();
    const safeExt = path.extname(file.originalname || '').toLowerCase() === '.pdf' ? '.pdf' : '';
    cb(null, `${Date.now()}-${uniqueId}${safeExt}`);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isPdfMime =
    file.mimetype === 'application/pdf' || file.mimetype === 'application/x-pdf';

  if (ext !== '.pdf' || !isPdfMime) {
    const error = new Error('Only valid PDF files (.pdf) are allowed.');
    error.statusCode = 400;
    return cb(error, false);
  }
  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.maxFileSizeBytes,
    files: 1,
  },
});

module.exports = upload;
