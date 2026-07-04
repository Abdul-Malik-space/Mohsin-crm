const ActivityLog = require("../models/ActivityLog");

// Fire-and-forget activity logger used across all controllers
const logActivity = async ({
  req,
  module,
  actionType,
  recordId = "",
  recordName = "",
  description = "",
  status = "Success",
  riskLevel = "Low",
}) => {
  try {
    await ActivityLog.create({
      user: req.user ? req.user.name : "System",
      userRole: req.user && req.user.role ? req.user.role.name : "",
      userId: req.user ? req.user._id : undefined,
      module,
      actionType,
      status,
      riskLevel,
      recordId: String(recordId || ""),
      recordName,
      ipAddress: req.ip,
      device: req.headers["user-agent"] || "",
      source: "Web App",
      description,
    });
  } catch (err) {
    console.error("Activity log error:", err.message);
  }
};

module.exports = logActivity;
