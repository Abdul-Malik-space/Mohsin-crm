const mongoose = require("mongoose");

const followUpSchema = new mongoose.Schema(
  {
    client: { type: String, required: true },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    type: { type: String, enum: ["Call", "WhatsApp", "Email", "Meeting", "Visit"], default: "Call" },
    date: { type: String, required: true },
    time: { type: String, default: "" },
    status: { type: String, enum: ["Scheduled", "Pending", "Done", "Missed", "Rescheduled"], default: "Scheduled" },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    assignedTo: { type: String, default: "Admin" },
    relatedTo: { type: String, default: "General" },
    reminder: { type: String, default: "30 minutes before" },
    outcome: { type: String, default: "" },
    notes: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FollowUp", followUpSchema);
