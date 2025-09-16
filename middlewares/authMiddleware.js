module.exports = {
  ensureAuth: (req, res, next) => {
    if (req.session.user) return next();
    req.flash("error_msg", "Please login first");
    res.redirect("/login");
  },
  ensureAdmin: (req, res, next) => {
    if (req.session.user && req.session.user.role === "admin") return next();
    req.flash("error_msg", "Admin access only");
    res.redirect("/dashboard");
  },
};
