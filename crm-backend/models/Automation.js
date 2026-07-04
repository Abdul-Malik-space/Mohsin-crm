const mongoose = require("mongoose");

const automationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    module: { type: String, default: "Leads" },
    status: { type: String, enum: ["Active", "Paused", "Draft"], default: "Active" },
    triggerType: {
      type: String,
      enum: ["Record Created", "Record Updated", "Field Changed", "Time Based", "Manual"],
      default: "Record Created",
    },
    triggerEvent: { type: String, default: "" },
    conditionField: { type: String, default: "" },
    conditionOperator: {
      type: String,
      enum: ["Equals", "Not Equals", "Contains", "Greater Than", "Less Than"],
      default: "Equals",
    },
    conditionValue: { type: String, default: "" },
    actionType: {
      type: String,
      enum: ["Create Task", "Send Email", "Send Notification", "Update Field", "Call Webhook", "Assign Owner"],
      default: "Create Task",
    },
    actionSummary: { type: String, default: "" },
    owner: { type: String, default: "Admin User" },
    runMode: { type: String, enum: ["Instant", "Delayed", "Scheduled"], default: "Instant" },
    delayValue: { type: Number, default: 0 },
    delayUnit: { type: String, enum: ["Minutes", "Hours", "Days"], default: "Minutes" },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    tags: { type: String, default: "" },
    emailTo: { type: String, default: "" },
    webhookUrl: { type: String, default: "" },
    notifyOwner: { type: Boolean, default: true },
    stopOnError: { type: Boolean, default: true },
    requireApproval: { type: Boolean, default: false },
    runCount: { type: Number, default: 0 },
    lastRunAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Automation", automationSchema);
