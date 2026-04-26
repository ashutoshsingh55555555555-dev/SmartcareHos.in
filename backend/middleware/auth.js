const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  const bearer = req.headers.authorization;
  
  // Try to extract token from Authorization header
  if (bearer && bearer.startsWith('Bearer ')) {
    const token = bearer.split(' ')[1];
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = payload; // { id, role, iat, exp }
      return next();
    } catch (err) {
      // Invalid token — allow as guest
      req.user = { id: null, role: 'guest' };
      return next();
    }
  }
  
  // No Authorization header — allow as guest
  req.user = { id: null, role: 'guest' };
  next();
};

