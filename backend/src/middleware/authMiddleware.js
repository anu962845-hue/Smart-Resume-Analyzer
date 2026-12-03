const jwt = require('jsonwebtoken');
const env = require('../config/env');
const store = require('../repositories/store');

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.',
      });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await store.findUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found. Please log in again.',
      });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      targetRole: user.targetRole,
      collegeOrCompany: user.collegeOrCompany,
      darkMode: user.darkMode,
    };
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session token. Please log in again.',
    });
  }
}

module.exports = { requireAuth };
