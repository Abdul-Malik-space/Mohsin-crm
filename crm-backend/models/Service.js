const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    sku: { type: String, default: "" },
    category: { type: String, default: "SEO" },
    status: { type: String, enum: ["Active", "Inactive", "Draft"], default: "Active" },
    visibility: { type: String, enum: ["Public Catalog", "Internal Only"], default: "Public Catalog" },
    pricingType: { type: String, enum: ["Fixed", "Hourly", "Custom Quote"], default: "Fixed" },
    billingCycle: { type: String, enum: ["One-time", "Monthly", "Yearly"], default: "One-time" },
    basePrice: { type: Number, default: 0 },
    cost: { type: Number, default: 0 },
    taxRate: { type: Number, default: 0 },
    currency: { type: String, default: "USD" },
    deliveryTime: { type: Number, default: 0 },
    deliveryUnit: { type: String, enum: ["Days", "Weeks", "Months"], default: "Days" },
    sla: { type: String, default: "" },
    owner: { type: String, default: "Admin User" },
    pipeline: { type: String, default: "" },
    tags: { type: String, default: "" },
    description: { type: String, default: "" },
    included: { type: String, default: "" },
    exclusions: { type: String, default: "" },
    addOns: { type: String, default: "" },
    approvalRequired: { type: Boolean, default: true },
    clientFacing: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);
