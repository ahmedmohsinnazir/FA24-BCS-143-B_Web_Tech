const jwt = require('jsonwebtoken');

function requireLogin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'Please log in first' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // Rejects old tokens that hold a numeric PostgreSQL user id
    if (typeof payload.id !== 'string') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    req.user = payload;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = requireLogin;
