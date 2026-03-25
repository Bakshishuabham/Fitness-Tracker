// backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

/**
 * @desc    Protect routes - Verifies JWT Token
 */
// backend/middleware/authMiddleware.js

const protect = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // 1. Get token
      const token = req.headers.authorization.split(' ')[1];

      // 2. Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 3. FIX: Only attach the ID to req.user
      // This ensures 'req.user.id' is a clean string, 
      // not an object containing metadata like { id, iat, exp }
      req.user = { id: decoded.id };

      return next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
  }

  return res.status(401).json({ success: false, message: 'Not authorized, no token' });
};

/**
 * @desc    Guest middleware - prevents logged-in users from seeing login/register
 */
const guest = (req, res, next) => {
  const token = req.headers.authorization;
  
  if (!token) {
    return next();
  }
  
  // If token exists, redirect to dashboard (client-side usually handles this, 
  // but we send a status to let the frontend know)
  res.status(403).json({ success: false, message: 'Already logged in' });
};

module.exports = { protect, guest };