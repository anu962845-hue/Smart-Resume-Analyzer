const env = require('./config/env');
const { connectDatabase } = require('./config/db');
const app = require('./app');

async function startServer() {
  try {
    const dbInfo = await connectDatabase();
    app.listen(env.port, '0.0.0.0', () => {
      console.log(`Smart Resume Analyzer API running on http://localhost:${env.port}`);
      console.log(`Database mode: ${dbInfo.mode}`);
      console.log(
        `AI mode: ${
          env.geminiApiKey
            ? `Gemini (${env.geminiModel})`
            : 'Rule-based ATS Engine (set GEMINI_API_KEY in .env to enable Gemini AI)'
        }`
      );
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
