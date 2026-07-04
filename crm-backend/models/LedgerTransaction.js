const mongoose = require("mongoose");

const ledgerTransactionSchema = new mongoose.Schema(
  {
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "LedgerClient", required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice" },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
    date: { type: String, required: true },
    dueDate: { type: String, default: "" },
    type: {
      type: String,
      enum: ["Invoice", "Payment", "Credit Note", "Debit Note", "Adjustment"],
      default: "Invoice",
    },
    reference: { type: String, default: "" },
    description: { type: String, default: "" },
    debit: { type: Number, default: 0 },
    credit: { type: Number, default: 0 },
    balanceDue: { type: Number, default: 0 },
    method: { type: String, default: "—" },
    status: { type: String, enum: ["Pending", "Partial", "Paid", "Reconciled", "Overdue", "Cancelled"], default: "Pending" },
    source: { type: String, enum: ["Invoice", "Payment", "Manual", "System"], default: "Invoice" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reconciled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("LedgerTransaction", ledgerTransactionSchema);
