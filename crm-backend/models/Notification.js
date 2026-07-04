const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, default: "" },
    type: { type: String, default: "Lead Alert" },
    module: { type: String, default: "Leads" },
    status: { type: String, enum: ["Unread", "Read", "Archived"], default: "Unread" },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    channel: { type: String, enum: ["In-App", "Email", "SMS", "WhatsApp"], default: "In-App" },
    recipient: { type: String, default: "Admin User" },
    relatedRecord: { type: String, default: "" },
    dueAt: { type: String, default: "" },
    source: { type: String, default: "" },
    actionRequired: { type: Boolean, default: true },
    starred: { type: Boolean, default: false },
    tags: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
