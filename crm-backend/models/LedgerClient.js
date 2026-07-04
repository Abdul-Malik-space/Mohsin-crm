const mongoose = require("mongoose");

const ledgerClientSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    name: { type: String, required: true, trim: true },
    company: { type: String, default: "" },
    segment: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    creditLimit: { type: Number, default: 0 },
    openingBalance: { type: Number, default: 0 },
    totalDebit: { type: Number, default: 0 },
    totalCredit: { type: Number, default: 0 },
    currentBalance: { type: Number, default: 0 },
    lastTransactionAt: { type: Date },
    owner: { type: String, default: "Admin User" },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("LedgerClient", ledgerClientSchema);
