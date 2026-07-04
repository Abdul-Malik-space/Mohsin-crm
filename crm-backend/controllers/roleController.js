const asyncHandler = require("express-async-handler");
const Role = require("../models/Role");
const logActivity = require("../utils/logActivity");

// @desc Get all roles
// @route GET /api/roles
const getRoles = asyncHandler(async (req, res) => {
  const roles = await Role.find().sort("name");
  res.json({ success: true, data: roles, moduleKeys: Role.MODULE_KEYS, actions: Role.PERMISSION_ACTIONS });
});

// @desc Get single role
// @route GET /api/roles/:id
const getRole = asyncHandler(async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) {
    res.status(404);
    throw new Error("Role not found");
  }
  res.json({ success: true, data: role });
});

// @desc Create a new role with custom permissions
// @route POST /api/roles
// body: { name, description, permissions: { leads: ["View","Create"], ... } }
const createRole = asyncHandler(async (req, res) => {
  const { name, description, permissions } = req.body;

  if (!name) {
    res.status(400);
    throw new Error("Role name is required");
  }

  const role = await Role.create({
    name,
    description,
    permissions: permissions || {},
  });

  await logActivity({
    req,
    module: "Settings",
    actionType: "Permission Changed",
    recordId: role._id,
    recordName: role.name,
    description: `New role "${role.name}" created`,
    riskLevel: "Medium",
  });

  res.status(201).json({ success: true, data: role });
});

// @desc Update a role's details or permissions
// @route PUT /api/roles/:id
const updateRole = asyncHandler(async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) {
    res.status(404);
    throw new Error("Role not found");
  }

  if (role.isSystem && role.name === "Admin" && req.body.permissions) {
    res.status(400);
    throw new Error("Admin role permissions cannot be restricted (must always keep full access).");
  }

  const { name, description, permissions } = req.body;
  if (name) role.name = name;
  if (description !== undefined) role.description = description;
  if (permissions) role.permissions = permissions;

  const updated = await role.save();

  await logActivity({
    req,
    module: "Settings",
    actionType: "Permission Changed",
    recordId: updated._id,
    recordName: updated.name,
    description: `Role "${updated.name}" permissions updated`,
    riskLevel: "High",
  });

  res.json({ success: true, data: updated });
});

// @desc Delete a role (cannot delete system Admin role, or a role still assigned to users)
// @route DELETE /api/roles/:id
const deleteRole = asyncHandler(async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) {
    res.status(404);
    throw new Error("Role not found");
  }

  if (role.isSystem) {
    res.status(400);
    throw new Error("System roles cannot be deleted");
  }

  const User = require("../models/User");
  const inUse = await User.countDocuments({ role: role._id });
  if (inUse > 0) {
    res.status(400);
    throw new Error(`Cannot delete role: ${inUse} user(s) are still assigned to it.`);
  }

  await role.deleteOne();

  await logActivity({
    req,
    module: "Settings",
    actionType: "Permission Changed",
    recordId: req.params.id,
    recordName: role.name,
    description: `Role "${role.name}" deleted`,
    riskLevel: "High",
  });

  res.json({ success: true, data: {} });
});

module.exports = { getRoles, getRole, createRole, updateRole, deleteRole };
