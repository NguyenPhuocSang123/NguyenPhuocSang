const express = require("express");

const User = require("../models/User");
const { requireAuth } = require("../middlewares/auth");

const router = express.Router();

router.get("/", (req, res) => {
  if (req.currentUser) {
    return res.redirect("/dashboard");
  }

  return res.redirect("/login");
});

router.get("/login", (req, res) => {
  if (req.currentUser) {
    return res.redirect("/dashboard");
  }

  return res.render("auth/login", { title: "Dang nhap" });
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const normalizedLogin = String(username || "").trim().toLowerCase();
  const user = await User.findOne({
    $or: [
      { username: normalizedLogin },
      { email: normalizedLogin },
    ],
  });

  if (!user || !user.isActive || !(await user.comparePassword(password))) {
    req.session.errorMessage = "Thong tin dang nhap khong hop le.";
    return res.redirect("/login");
  }

  req.session.userId = user._id.toString();
  req.session.successMessage = "Dang nhap thanh cong.";
  return res.redirect("/dashboard");
});

router.post("/logout", requireAuth, (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

module.exports = router;
