function ensureAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  req.flash('error_msg', 'Please log in to view that resource.');
  res.redirect('/login');
}

function ensureRole(role) {
  return (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === role) {
      return next();
    }
    return res.status(403).render('403');
  };
}

module.exports = {
  ensureAuthenticated,
  ensureRole
};

