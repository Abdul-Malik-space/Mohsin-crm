const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Role = require("../models/Role");
const logActivity = require("../utils/logActivity");

// @desc List team members
// @route GET /api/team
const getTeam = asyncHandler(async (req, res) => {
  const { search, status, role } = req.query;
  const query = {};
  if (status) query.status = status;
  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const users = await User.find(query).populate("role").sort("-createdAt");
  res.json({ success: true, count: users.length, data: users });
});

const getTeamMember = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate("role");
  if (!user) {
    res.status(404);
    throw new Error("Team member not found");
  }
  res.json({ success: true, data: user });
});

// @desc Invite/create a new team member
// @route POST /api/team
const inviteTeamMember = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    phone,
    roleId,
    department,
    manager,
    location,
    seatType,
    requireTwoFactor,
    restrictIp,
    notes,
  } = req.body;

  if (!name || !email || !roleId) {
    res.status(400);
    throw new Error("Name, email and role are required");
  }

  const role = await Role.findById(roleId);
  if (!role) {
    res.status(400);
    throw new Error("Selected role does not exist");
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(400);
    throw new Error("A user with this email already exists");
  }

  const tempPassword = password || Math.random().toString(36).slice(-10) + "A1!";

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password: tempPassword,
    phone,
    role: roleId,
    department,
    manager,
    location,
    seatType,
    requireTwoFactor,
    restrictIp,
    notes,
    status: "Invited",
  });

  await logActivity({
    req,
    module: "Team",
    actionType: "Created",
    recordId: user._id,
    recordName: user.name,
    description: `Invited new team member with role "${role.name}"`,
  });

  res.status(201).json({
    success: true,
    data: user,
    temporaryPassword: password ? undefined : tempPassword,
  });
});

// @desc Update team member (profile, role, status)
// @route PUT /api/team/:id
const updateTeamMember = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("Team member not found");
  }

  const allowedFields = [
    "name",
    "phone",
    "department",
    "manager",
    "location",
    "seatType",
    "status",
    "requireTwoFactor",
    "restrictIp",
    "notes",
  ];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });

  if (req.body.roleId) user.role = req.body.roleId;

  const updated = await user.save();

  await logActivity({
    req,
    module: "Team",
    actionType: "Updated",
    recordId: updated._id,
    recordName: updated.name,
    description: "Team member updated",
  });

  res.json({ success: true, data: updated });
});

// @desc Delete/remove team member
// @route DELETE /api/team/:id
const deleteTeamMember = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("Team member not found");
  }

  if (String(user._id) === String(req.user._id)) {
    res.status(400);
    throw new Error("You cannot delete your own account");
  }

  await user.deleteOne();

  await logActivity({
    req,
    module: "Team",
    actionType: "Deleted",
    recordId: req.params.id,
    recordName: user.name,
    description: "Team member removed",
    riskLevel: "High",
  });

  res.json({ success: true, data: {} });
});

module.exports = { getTeam, getTeamMember, inviteTeamMember, updateTeamMember, deleteTeamMember };
