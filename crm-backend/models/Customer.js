const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", lowercase: true, trim: true },
    company: { type: String, default: "" },
    service: { type: String, default: "" },

    status: {
      type: String,
      enum: ["Active", "Inactive", "Churned"],
      default: "Active",
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Partial", "Paid", "Overdue"],
      default: "Pending",
    },

    totalValue: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },

    source: { type: String, default: "Direct" },
    owner: { type: String, default: "Admin" },

    lastContact: { type: String, default: "" },
    nextFollowUp: { type: String, default: "" },

    tags: { type: [String], default: [] },
    notes: { type: String, default: "" },

    convertedFromLead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);