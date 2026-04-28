const User = require("../models/User");

async function attachCurrentUser(req, res, next) {
  if (!req.session.userId) {
    return next();
  }

  req.currentUser = await User.findById(req.session.userId).lean();
  return next();
}

function requireAuth(req, res, next) {
  if (!req.currentUser) {
    req.session.errorMessage = "Vui long dang nhap de tiep tuc.";
    return res.redirect("/login");
  }

  return next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.currentUser || !roles.includes(req.currentUser.role)) {
      req.session.errorMessage = "Ban khong co quyen truy cap chuc nang nay.";
      return res.redirect("/dashboard");
    }

    return next();
  };
}

module.exports = {
  attachCurrentUser,
  requireAuth,
  requireRole,
};
