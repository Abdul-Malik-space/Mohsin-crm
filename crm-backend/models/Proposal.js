const mongoose = require("mongoose");

const proposalItemSchema = new mongoose.Schema(
  {
    service: { type: String, default: "" },
    description: { type: String, default: "" },
    quantity: { type: Number, default: 1, min: 0 },
    unitPrice: { type: Number, default: 0, min: 0 },
    amount: { type: Number, default: 0, min: 0 },
  },
  { _id: true }
);

const proposalSchema = new mongoose.Schema(
  {
    proposalNo: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },

    leadId: { type: mongoose.Schema.Types.ObjectId, ref: "Lead" },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    dealId: { type: mongoose.Schema.Types.ObjectId, ref: "Deal" },

    customer: { type: String, required: true, trim: true },
    company: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    service: { type: String, default: "" },

    issueDate: { type: String, default: "" },
    validUntil: { type: String, default: "" },
    currency: { type: String, default: "PKR" },

    items: { type: [proposalItemSchema], default: [] },
    subTotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    taxRate: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ["Draft", "Sent", "Accepted", "Rejected", "Expired", "Converted"],
      default: "Draft",
    },
    owner: { type: String, default: "Admin" },
    terms: { type: String, default: "" },
    notes: { type: String, default: "" },
    sentAt: { type: Date },
    acceptedAt: { type: Date },
    convertedInvoiceId: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

proposalSchema.pre("validate", function (next) {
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
  next();
});

module.exports = mongoose.model("Proposal", proposalSchema);
