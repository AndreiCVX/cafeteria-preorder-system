// CSRF protection: one random token per session, sent back in a hidden _csrf field.
// Every POST without the right token is refused with 403 (see DEF-005).
const crypto = require('crypto');

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

module.exports = function csrf(req, res, next) {
  if (!req.session.csrfToken) req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  res.locals.csrfToken = req.session.csrfToken;
  if (SAFE_METHODS.includes(req.method)) return next();

  const sent = Buffer.from(String((req.body && req.body._csrf) || ''));
  const expected = Buffer.from(req.session.csrfToken);
  const ok = sent.length === expected.length && crypto.timingSafeEqual(sent, expected);
  if (!ok) {
    return res.status(403).render('error', {
      code: 403,
      message: 'This form has expired or did not come from this site. Go back, reload the page and try again.'
    });
  }
  next();
};
