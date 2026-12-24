// Admin pages use the session. Customer JWT login (middleware/auth.js) is separate.
function requireAdmin(req, res, next) {
  if (req.session.isAdmin) return next();
  req.flash('error', 'Please log in first');
  res.redirect('/admin/login');
}

module.exports = requireAdmin;
