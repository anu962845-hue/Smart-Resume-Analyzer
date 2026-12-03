const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const maxFileSizeMb = Number(process.env.MAX_FILE_SIZE_MB) || 5;

module.exports = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: (process.env.MONGODB_URI || '').trim(),
  jwtSecret:
    (process.env.JWT_SECRET || '').trim() ||
    'dev_only_smart_resume_analyzer_secret_change_in_production',
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  maxFileSizeBytes: maxFileSizeMb * 1024 * 1024,
  maxFileSizeMb,
  uploadsDir: path.resolve(__dirname, '../../uploads'),
  dataDir: path.resolve(__dirname, '../../data'),
};
