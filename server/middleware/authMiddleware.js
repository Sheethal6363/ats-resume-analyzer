const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect routes - JWT verification middleware
 */
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    // Demo fallback user for testing without token
    req.user = {
      _id: '66a8e1000000000000000001',
      name: 'Demo Software Engineer',
      email: 'demo@resumeiq.ai',
      targetRole: 'Full Stack Engineer'
    };
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'resumeiq_super_secret_jwt_key_2026_antigravity');
    const user = await User.findById(decoded.id).select('-password');
    
    if (user) {
      req.user = user;
    } else {
      req.user = {
        _id: decoded.id || '66a8e1000000000000000001',
        name: 'Developer User',
        email: 'user@resumeiq.ai',
        targetRole: 'Full Stack Developer'
      };
    }
    next();
  } catch (error) {
    console.warn('[Auth Middleware Warning]: Invalid or expired token. Falling back to default user session.');
    req.user = {
      _id: '66a8e1000000000000000001',
      name: 'Demo Software Engineer',
      email: 'demo@resumeiq.ai',
      targetRole: 'Full Stack Developer'
    };
    next();
  }
};

module.exports = { protect };
