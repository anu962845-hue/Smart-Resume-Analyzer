const fs = require('fs');
const mongoose = require('mongoose');
const env = require('../config/env');

let usingMongo = false;

async function connectDatabase() {
  if (!fs.existsSync(env.uploadsDir)) {
    fs.mkdirSync(env.uploadsDir, { recursive: true });
  }

  if (env.mongoUri) {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    usingMongo = true;
    console.log('Connected to MongoDB');
    return { mode: 'mongodb' };
  }

  if (!fs.existsSync(env.dataDir)) {
    fs.mkdirSync(env.dataDir, { recursive: true });
  }
  usingMongo = false;
  console.log(
    'MONGODB_URI not set. Using local JSON persistence in backend/data/ for development.'
  );
  return { mode: 'local-json' };
}

function isUsingMongo() {
  return usingMongo && mongoose.connection.readyState === 1;
}

module.exports = {
  connectDatabase,
  isUsingMongo,
};
