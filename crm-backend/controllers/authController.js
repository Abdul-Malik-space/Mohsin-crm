const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Role = require("../models/Role");
const generateToken = require("../utils/generateToken");
const logActivity = require("../utils/logActivity");

// @desc Login
// @route POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() })
    .select("+password")
    .populate("role");

  if (!user || !(await user.matchPassword(password))) {
    await logActivity({
      req,
      module: "Auth",
      actionType: "Failed Attempt",
      description: `Failed login attempt for ${email}`,
      status: "Failed",
      riskLevel: "Medium",
    });
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (user.status !== "Active") {
    res.status(403);
    throw new Error("Your account is not active. Contact your Admin.");
  }

  user.lastLogin = new Date();
  await user.save();

  req.user = user;
  await logActivity({
    req,
    module: "Auth",
    actionType: "Login",
    recordId: user._id,
    recordName: user.name,
    description: "User logged in",
  });

  res.json({
    success: true,
    token: generateToken(user._id),
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    },
  });
});

// @desc Register the very first Admin account (only works if no users exist yet)
// @route POST /api/auth/register-first-admin
const registerFirstAdmin = asyncHandler(async (req, res) => {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    res.status(400);
    throw new Error("Setup already completed. Ask your Admin to create your account from Team module.");
  }

  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email and password are required");
  }

  let adminRole = await Role.findOne({ name: "Admin" });
  if (!adminRole) {
    adminRole = await Role.create({
      name: "Admin",
      description: "Full access to all CRM modules and settings.",
      isSystem: true,
      permissions: Object.fromEntries(
        Role.MODULE_KEYS.map((key) => [
          key,
          ["View", "Create", "Edit", "Delete", "Convert", "Payments", "Won/Lost", "Reassign", "Export", "Send", "Approve", "Reconcile"],
        ])
      ),
    });
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: adminRole._id,
    status: "Active",
  });

  res.status(201).json({
    success: true,
    token: generateToken(user._id),
    data: { id: user._id, name: user.name, email: user.email, role: adminRole },
  });
});

// @desc Get current logged-in user + permissions
// @route GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

// @desc Change own password
// @route PUT /api/auth/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");

  if (!(await user.matchPassword(currentPassword))) {
    res.status(401);
    throw new Error("Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: "Password updated successfully" });
});

module.exports = { login, registerFirstAdmin, getMe, changePassword };
