const mongoose = require("mongoose");

const invoiceItemSchema = new mongoose.Schema(
  {
    service: { type: String, default: "" },
    description: { type: String, default: "" },
    quantity: { type: Number, default: 1, min: 0 },
    unitPrice: { type: Number, default: 0, min: 0 },
    amount: { type: Number, default: 0, min: 0 },
  },
  { _id: true }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNo: { type: String, required: true, unique: true, trim: true },
    title: { type: String, default: "" },

    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    dealId: { type: mongoose.Schema.Types.ObjectId, ref: "Deal" },
    proposalId: { type: mongoose.Schema.Types.ObjectId, ref: "Proposal" },
    ledgerClientId: { type: mongoose.Schema.Types.ObjectId, ref: "LedgerClient" },
    ledgerTransactionId: { type: mongoose.Schema.Types.ObjectId, ref: "LedgerTransaction" },

    customer: { type: String, required: true, trim: true },
    company: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    service: { type: String, default: "" },

    issueDate: { type: String, default: "" },
    dueDate: { type: String, default: "" },
    currency: { type: String, default: "PKR" },

    items: { type: [invoiceItemSchema], default: [] },
    subTotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    taxRate: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true, default: 0 },
    paidAmount: { type: Number, default: 0 },
    balanceDue: { type: Number, default: 0 },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Partial", "Paid", "Overdue", "Cancelled"],
      default: "Pending",
    },
    status: {
      type: String,
      enum: ["Draft", "Sent", "Pending", "Partial", "Paid", "Overdue", "Cancelled"],
      default: "Pending",
    },
    paymentMethod: {
      type: String,
      enum: ["Bank Transfer", "Cash", "JazzCash", "EasyPaisa", "Card", "Cheque", "Other", ""],
      default: "",
    },
    notes: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

invoiceSchema.pre("validate", function (next) {
  this.items = (this.items || []).map((item) => {
    const quantity = Number(item.quantity || 0);
    const unitPrice = Number(item.unitPrice || 0);
    item.amount = item.amount || quantity * unitPrice;
    return item;
  });

  const itemTotal = (this.items || []).reduce((sum, item) => sum + Number(item.amount || 0), 0);
  this.subTotal = Number(this.subTotal || itemTotal || 0);
  const taxable = Math.max(this.subTotal - Number(this.discount || 0), 0);
  this.taxAmount = Number(this.taxAmount || ((taxable * Number(this.taxRate || 0)) / 100));
  this.totalAmount = Number(this.totalAmount || (taxable + this.taxAmount));
  this.paidAmount = Number(this.paidAmount || 0);
  this.balanceDue = Math.max(Number(this.totalAmount || 0) - Number(this.paidAmount || 0), 0);

  if (this.paymentStatus !== "Cancelled") {
    if (this.paidAmount <= 0) this.paymentStatus = "Pending";
    else if (this.balanceDue <= 0) this.paymentStatus = "Paid";
    else this.paymentStatus = "Partial";
  }

  if (!["Draft", "Sent", "Cancelled"].includes(this.status)) {
    this.status = this.paymentStatus;
  }

  next();
});

module.exports = mongoose.model("Invoice", invoiceSchema);
