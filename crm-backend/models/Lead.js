const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", lowercase: true, trim: true },
    company: { type: String, default: "" },
    service: { type: String, default: "" },

    source: {
      type: String,
      enum: ["Facebook", "WhatsApp", "Referral", "Google", "Website", "Direct", "Other"],
      default: "Facebook",
    },

    status: {
      type: String,
      enum: ["New", "Contacted", "Interested", "Converted", "Lost"],
      default: "New",
    },

    priority: {
      type: String,
      enum: ["Hot", "Warm", "Cold"],
      default: "Hot",
    },

    owner: { type: String, default: "Admin" },
    notes: { type: String, default: "" },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    convertedCustomer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },

    convertedDeal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Deal",
      default: null,
    },

    convertedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    convertedAt: {
      type: Date,
      default: null,
    },

    conversionNotes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Lead", leadSchema);