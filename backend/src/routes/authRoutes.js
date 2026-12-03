const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const store = require('../repositories/store');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    targetRole: user.targetRole || 'Software Engineer',
    collegeOrCompany: user.collegeOrCompany || '',
    darkMode: Boolean(user.darkMode),
    createdAt: user.createdAt,
  };
}

function createToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email },
    env.jwtSecret,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, targetRole, collegeOrCompany } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required.',
      });
    }

    const normalizedEmail = String(email || '').toLowerCase().trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const existing = await store.findUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const createdUser = await store.createUser({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      targetRole: targetRole ? String(targetRole).trim() : 'Software Engineer',
      collegeOrCompany: collegeOrCompany ? String(collegeOrCompany).trim() : '',
      darkMode: false,
    });

    const token = createToken(createdUser);
    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: sanitizeUser(createdUser),
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = String(email || '').toLowerCase().trim();

    if (!normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await store.findUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const passwordMatches = await bcrypt.compare(String(password), user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = createToken(user);
    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email, newPassword } = req.body || {};
    const normalizedEmail = String(email || '').toLowerCase().trim();

    if (!normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your registered email address.',
      });
    }

    const user = await store.findUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with that email address.',
      });
    }

    // If newPassword is provided, reset directly (for local development/demo without SMTP server)
    if (newPassword !== undefined) {
      if (String(newPassword).length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters long.',
        });
      }
      const passwordHash = await bcrypt.hash(String(newPassword), 10);
      await store.updateUser(user.id, { passwordHash });
      return res.json({
        success: true,
        message: 'Password updated successfully. You can now log in with your new password.',
      });
    }

    return res.json({
      success: true,
      message:
        'Account verified. Enter a new password to complete your reset (email delivery requires SMTP configuration).',
      canResetDirectly: true,
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/auth/profile
router.get('/profile', requireAuth, async (req, res) => {
  return res.json({
    success: true,
    user: req.user,
  });
});

// PUT /api/auth/profile
router.put('/profile', requireAuth, async (req, res, next) => {
  try {
    const { name, targetRole, collegeOrCompany, darkMode } = req.body || {};
    const updates = {};

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Name cannot be empty.',
        });
      }
      updates.name = String(name).trim();
    }
    if (targetRole !== undefined) {
      updates.targetRole = String(targetRole).trim();
    }
    if (collegeOrCompany !== undefined) {
      updates.collegeOrCompany = String(collegeOrCompany).trim();
    }
    if (darkMode !== undefined) {
      updates.darkMode = Boolean(darkMode);
    }

    const updatedUser = await store.updateUser(req.user.id, updates);
    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
