const mongoose = require("mongoose");

const dealSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    client: { type: String, required: true },
    company: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    service: { type: String, default: "" },
    amount: { type: Number, default: 0 },

    stage: {
      type: String,
      enum: ["Requirement Taken", "Proposal Sent", "Negotiation", "Won", "Lost"],
      default: "Requirement Taken",
    },

    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    owner: { type: String, default: "Admin" },
    source: { type: String, default: "Direct" },
    expectedCloseDate: { type: String, default: "" },
    nextStep: { type: String, default: "" },
    probability: { type: Number, default: 20 },
    status: { type: String, enum: ["Open", "Won", "Lost"], default: "Open" },
    notes: { type: String, default: "" },
    lossReason: { type: String, default: "" },

    convertedFromLead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      default: null,
    },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Deal", dealSchema);