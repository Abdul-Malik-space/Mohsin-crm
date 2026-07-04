const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    user: { type: String, default: "" },
    userRole: { type: String, default: "" },
    module: { type: String, default: "" },
    actionType: {
      type: String,
      enum: [
        "Created",
        "Updated",
        "Deleted",
        "Assigned",
        "Status Changed",
        "Login",
        "Logout",
        "Permission Changed",
        "Automation Run",
        "File Downloaded",
        "Failed Attempt",
      ],
      default: "Created",
    },
    status: { type: String, enum: ["Success", "Failed", "Warning"], default: "Success" },
    riskLevel: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Low" },
    recordId: { type: String, default: "" },
    recordName: { type: String, default: "" },
    fieldName: { type: String, default: "" },
    oldValue: { type: String, default: "" },
    newValue: { type: String, default: "" },
    ipAddress: { type: String, default: "" },
    device: { type: String, default: "" },
    source: { type: String, default: "Web App" },
    location: { type: String, default: "" },
    description: { type: String, default: "" },
    metadata: { type: String, default: "" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: false }
);

module.exports = mongoose.model("ActivityLog", activityLogSchema);
