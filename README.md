# Smart Resume Analyzer (Expo + React Native + Node.js)

An AI-powered **Smart Resume Analyzer** Android application built with **Expo + React Native (JavaScript)** and a **Node.js + Express.js** backend.

## Folder Structure

- `mobile/` — Expo + React Native Android mobile app (JavaScript)
  - `App.js` — Root app entry wrapping theme, auth, and navigation
  - `src/constants/theme.js` — Light & Dark mode Blue-Purple-White theme tokens
  - `src/config/apiConfig.js` — Auto-detects LAN backend IP for Expo Go / Emulator + custom URL support
  - `src/services/api.js` — REST + `expo-file-system` multipart upload client with progress tracking
  - `src/context/` — `ThemeContext.js` & `AuthContext.js`
  - `src/components/` — `GradientHeader.js`, `CircularProgress.js`, `SkillChip.js`, `InfoBanner.js`, `LoadingOverlay.js`
  - `src/navigation/AppNavigator.js` — Splash, Auth Stack, Bottom Tabs, and Report Stack
  - `src/screens/` — Splash, Login, Signup, Forgot Password, Home Dashboard, Resume Upload, Analysis Report, Job Match, History, and Profile & Settings
- `backend/` — Node.js + Express.js API Server
  - `src/server.js` & `src/app.js` — Express server with Helmet, CORS, and rate limiting
  - `src/config/` — Environment variables (`env.js`) and MongoDB / local JSON fallback (`db.js`)
  - `src/models/` — Mongoose `User.js` and `Resume.js` schemas
  - `src/middleware/` — JWT authentication (`authMiddleware.js`) and PDF upload validation (`uploadMiddleware.js`)
  - `src/services/` — PDF parsing (`pdfService.js`), transparent ATS scoring rubric (`atsScoringService.js`), and Google Gemini AI integration (`aiService.js`)
  - `src/routes/` — `/api/auth/*` and `/api/resume/*` endpoints
  - `tests/api.test.js` — End-to-end API test suite

## Quick Start

### 1. Start the Backend Server

```powershell
cd backend
npm install
npm run dev
```

Optional: Edit `backend/.env` to add:
- `MONGODB_URI` — Your MongoDB Atlas connection string (leave empty for local JSON persistence in `backend/data/`)
- `GEMINI_API_KEY` — Your free Google Gemini API key from Google AI Studio (leave empty to use the built-in deterministic ATS rubric engine)

### 2. Start the Expo Android App

Open a second terminal:

```powershell
cd mobile
npx expo start
```

- Scan the QR code with **Expo Go** on your Android phone (make sure phone and laptop are on the same Wi-Fi), or press `a` to open on an Android Emulator.
- If your phone cannot reach the backend automatically, tap **Configure Backend Server URL** on the Login screen (or in **Profile → Backend API URL**) and enter `http://<YOUR_LAPTOP_IP>:5000/api`.
