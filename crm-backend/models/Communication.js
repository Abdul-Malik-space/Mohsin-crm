const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    sender: { type: String, default: "" },
    direction: { type: String, enum: ["Inbound", "Outbound"], default: "Outbound" },
    text: { type: String, default: "" },
    sentAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const communicationSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true },
    contactName: { type: String, required: true },
    contactEmail: { type: String, default: "" },
    contactPhone: { type: String, default: "" },
    company: { type: String, default: "" },
    channel: { type: String, enum: ["Email", "WhatsApp", "Call", "SMS", "Chat"], default: "Email" },
    status: { type: String, enum: ["Open", "Pending", "Resolved", "Closed"], default: "Open" },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    assignedTo: { type: String, default: "Admin User" },
    relatedType: { type: String, enum: ["Lead", "Customer", "Deal", "Project", "General"], default: "Lead" },
    relatedRecord: { type: String, default: "" },
    source: { type: String, default: "" },
    sentiment: { type: String, enum: ["Positive", "Neutral", "Negative"], default: "Neutral" },
    tags: { type: String, default: "" },
    slaDue: { type: String, default: "" },
    firstMessage: { type: String, default: "" },
    internalNotes: { type: String, default: "" },
    messages: { type: [messageSchema], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Communication", communicationSchema);
