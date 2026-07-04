const asyncHandler = require("express-async-handler");
const Payment = require("../models/Payment");
const Invoice = require("../models/Invoice");
const buildCrudController = require("./crudControllerFactory");
const logActivity = require("../utils/logActivity");
const { createPaymentLedger, upsertInvoiceLedger, recalcLedgerClientBalance } = require("../utils/ledgerHelpers");
const LedgerTransaction = require("../models/LedgerTransaction");

const base = buildCrudController(Payment, {
  moduleLabel: "Payments",
  nameField: "invoiceNo",
  searchFields: ["invoiceNo", "customer", "company", "paymentMethod", "status"],
});

const createPayment = asyncHandler(async (req, res) => {
  const payload = { ...req.body, createdBy: req.user?._id };

  let invoice = null;
  if (payload.invoiceId) invoice = await Invoice.findById(payload.invoiceId);
  if (!invoice && payload.invoiceNo) invoice = await Invoice.findOne({ invoiceNo: payload.invoiceNo });

  if (invoice) {
    const amount = Number(payload.paidAmount || payload.amount || 0);
    if (amount > 0) {
      invoice.paidAmount = Number(invoice.paidAmount || 0) + amount;
      await invoice.save();
      await upsertInvoiceLedger(invoice, req.user?._id);
    }

    payload.invoiceId = invoice._id;
    payload.invoiceNo = invoice.invoiceNo;
    payload.customerId = invoice.customerId;
    payload.customer = payload.customer || invoice.customer;
    payload.company = payload.company || invoice.company;
    payload.phone = payload.phone || invoice.phone;
    payload.email = payload.email || invoice.email;
    payload.service = payload.service || invoice.service;
    payload.issueDate = payload.issueDate || invoice.issueDate;
    payload.dueDate = payload.dueDate || invoice.dueDate;
    payload.totalAmount = invoice.totalAmount;
    payload.paidAmount = Number(payload.paidAmount || payload.amount || 0);
    payload.balanceDue = invoice.balanceDue;
    payload.status = invoice.paymentStatus;
  }

  const payment = await Payment.create(payload);
  await createPaymentLedger(payment, req.user?._id);

  await logActivity({
    req,
    module: "Payments",
    actionType: "Created",
    recordId: payment._id,
    recordName: payment.invoiceNo,
    description: "Payment created and ledger updated",
  });

  res.status(201).json({ success: true, data: { payment, invoice } });
});

const updatePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) {
    res.status(404);
    throw new Error("Payment not found");
  }

  Object.assign(payment, req.body);
  await payment.save();
  await createPaymentLedger(payment, req.user?._id);

  await logActivity({
    req,
    module: "Payments",
    actionType: "Updated",
    recordId: payment._id,
    recordName: payment.invoiceNo,
    description: "Payment updated and ledger synced",
  });

  res.json({ success: true, data: payment });
});

const deletePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) {
    res.status(404);
    throw new Error("Payment not found");
  }

  if (payment.ledgerTransactionId) {
    const tx = await LedgerTransaction.findById(payment.ledgerTransactionId);
    if (tx) {
      tx.status = "Cancelled";
      await tx.save();
      await recalcLedgerClientBalance(tx.clientId);
    }
  }

  await payment.deleteOne();

  await logActivity({
    req,
    module: "Payments",
    actionType: "Deleted",
    recordId: req.params.id,
    recordName: payment.invoiceNo,
    description: "Payment deleted and ledger transaction cancelled",
    riskLevel: "Medium",
  });

  res.json({ success: true, data: {} });
});

module.exports = {
  ...base,
  createOne: createPayment,
  updateOne: updatePayment,
  deleteOne: deletePayment,
};
