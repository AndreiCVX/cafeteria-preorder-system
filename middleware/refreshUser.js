// Re-checks the logged-in user against the database on every request.
// Without this, a deactivated account or a role change by an admin would only
// take effect after the session expires (up to 2 hours). See DEF-001.
const userModel = require('../models/userModel');

module.exports = async function refreshUser(req, res, next) {
  const sessionUser = req.session.user;
  if (!sessionUser) return next();
  try {
    const user = await userModel.findById(sessionUser.id);
    if (!user || !user.is_active) {
      // Start a clean session so the old one cannot be reused
      return req.session.regenerate((err) => {
        if (err) return next(err);
        req.session.flash = {
          type: 'danger',
          text: 'Your session has ended because this account is no longer active.'
        };
        res.redirect('/login');
      });
    }
    // Pick up role or name changes made by an admin since login
    req.session.user.role = user.role;
    req.session.user.name = user.name;
    next();
  } catch (err) { next(err); }
};
