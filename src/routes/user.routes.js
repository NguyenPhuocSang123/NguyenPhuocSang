const express = require("express");

const User = require("../models/User");
const { requireAuth, requireRole } = require("../middlewares/auth");

const router = express.Router();

const ASSIGNABLE_ROLES = ["manager", "staff"];

router.get("/", requireAuth, requireRole("admin", "manager"), async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  return res.render("users/index", {
    title: "Quan ly tai khoan",
    users,
  });
});

router.get("/new", requireAuth, requireRole("admin"), (req, res) => {
  return res.render("users/form", {
    title: "Them tai khoan",
    user: {},
    availableRoles: ASSIGNABLE_ROLES,
    formAction: "/users",
    submitLabel: "Tao tai khoan",
  });
});

router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const role = ASSIGNABLE_ROLES.includes(req.body.role) ? req.body.role : "staff";
  await User.create({
    ...req.body,
    role,
  });
  req.session.successMessage = "Da tao tai khoan moi.";
  return res.redirect("/users");
});

router.get("/:id/edit", requireAuth, requireRole("admin"), async (req, res) => {
  const user = await User.findById(req.params.id).lean();
  return res.render("users/form", {
    title: "Cap nhat tai khoan",
    user,
    availableRoles: user.role === "admin" ? ["admin"] : ASSIGNABLE_ROLES,
    formAction: `/users/${req.params.id}?_method=PUT`,
    submitLabel: "Cap nhat tai khoan",
  });
});

router.put("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const targetUser = await User.findById(req.params.id);
  const role = targetUser.role === "admin"
    ? "admin"
    : (ASSIGNABLE_ROLES.includes(req.body.role) ? req.body.role : "staff");

  const payload = {
    fullName: req.body.fullName,
    username: req.body.username,
    role,
    isActive: req.body.isActive === "true",
  };

  if (req.body.password?.trim()) {
    payload.password = req.body.password.trim();
    targetUser.set(payload);
    await targetUser.save();
  } else {
    await User.findByIdAndUpdate(req.params.id, payload, { runValidators: true });
  }

  req.session.successMessage = "Da cap nhat tai khoan.";
  return res.redirect("/users");
});

module.exports = router;
