const mongoose = require("mongoose");

const notificationRuleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    trigger: { type: String, default: "New Lead Created" },
    module: { type: String, default: "Leads" },
    channel: { type: String, enum: ["In-App", "Email", "SMS", "WhatsApp"], default: "In-App" },
    recipient: { type: String, default: "Admin User" },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    frequency: { type: String, enum: ["Instant", "Hourly Digest", "Daily Digest"], default: "Instant" },
    enabled: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("NotificationRule", notificationRuleSchema);
