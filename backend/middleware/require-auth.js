const jwt = require('jsonwebtoken');

module.exports = function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Kirish talab qilinadi' });
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res.status(500).json({ error: 'Server autentifikatsiya sozlamasi tayyor emas' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.auth = { userId: payload.sub, role: payload.role, schoolId: payload.schoolId || null };
    return next();
  } catch (_error) {
    return res.status(401).json({ error: 'Kirish tokeni yaroqsiz yoki muddati tugagan' });
  }
};
