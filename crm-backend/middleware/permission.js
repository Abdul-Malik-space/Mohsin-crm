// Usage: checkPermission("leads", "Create")
// Looks up req.user.role.permissions.get("leads") -> ["View","Create","Edit","Delete","Convert"]
// "Admin" role (isSystem) always passes, as a safety net.
const checkPermission = (moduleKey, action) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      res.status(401);
      throw new Error("Not authorized");
    }

    const role = req.user.role;

    // System Admin role bypasses granular checks (full access)
    if (role.isSystem && role.name === "Admin") {
      return next();
    }

    const modulePermissions = role.permissions ? role.permissions.get(moduleKey) : undefined;

    if (!modulePermissions || !modulePermissions.includes(action)) {
      res.status(403);
      throw new Error(
        `Access denied: your role "${role.name}" does not have "${action}" permission on "${moduleKey}".`
      );
    }

    next();
  };
};

module.exports = checkPermission;
