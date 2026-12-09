const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');

// Team convention (enforced by semgrep-rules/express-missing-authorization.yaml):
// every data-changing route names requireAuth explicitly in its own definition.
function requireAuth(req, res, next) {
  const token = req.cookies && req.cookies.session;
  if (!token) {
    return res.status(401).json({ error: 'Not signed in' });
  }
  try {
    // Pin the algorithm so a token signed with "none" or another algorithm is rejected.
    const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    req.user = { id: Number(payload.sub) };
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid session' });
  }
}

module.exports = { requireAuth };
