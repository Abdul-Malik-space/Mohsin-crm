const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    invoiceNo: { type: String, required: true, trim: true },
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice" },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    ledgerClientId: { type: mongoose.Schema.Types.ObjectId, ref: "LedgerClient" },
    ledgerTransactionId: { type: mongoose.Schema.Types.ObjectId, ref: "LedgerTransaction" },

    customer: { type: String, required: true, trim: true },
    company: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    service: { type: String, default: "" },

    issueDate: { type: String, default: "" },
    dueDate: { type: String, default: "" },
    paymentDate: { type: String, default: "" },
    totalAmount: { type: Number, required: true, default: 0 },
    paidAmount: { type: Number, default: 0 },
    balanceDue: { type: Number },
    paymentMethod: {
      type: String,
      enum: ["Bank Transfer", "Cash", "JazzCash", "EasyPaisa", "Card", "Cheque", "Other"],
      default: "Bank Transfer",
    },
    referenceNo: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Pending", "Partial", "Paid", "Overdue", "Cancelled"],
      default: "Pending",
    },
    notes: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

paymentSchema.pre("validate", function (next) {
  this.totalAmount = Number(this.totalAmount || 0);
  this.paidAmount = Number(this.paidAmount || 0);
  if (this.balanceDue === undefined || this.balanceDue === null) {
    this.balanceDue = Math.max(this.totalAmount - this.paidAmount, 0);
  }
  if (this.status !== "Cancelled") {
    if (this.paidAmount <= 0) this.status = "Pending";
    else if (Number(this.balanceDue || 0) <= 0) this.status = "Paid";
    else this.status = "Partial";
  }
  next();
});

module.exports = mongoose.model("Payment", paymentSchema);
