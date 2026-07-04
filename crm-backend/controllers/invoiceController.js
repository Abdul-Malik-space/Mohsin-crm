const asyncHandler = require("express-async-handler");
const Invoice = require("../models/Invoice");
const Payment = require("../models/Payment");
const buildCrudController = require("./crudControllerFactory");
const logActivity = require("../utils/logActivity");
const { generateDocumentNo } = require("../utils/numbering");
const { upsertInvoiceLedger, createPaymentLedger } = require("../utils/ledgerHelpers");

const base = buildCrudController(Invoice, {
  moduleLabel: "Invoices",
  nameField: "invoiceNo",
  searchFields: ["invoiceNo", "customer", "company", "service", "paymentStatus", "status"],
});

const createInvoice = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  payload.invoiceNo = payload.invoiceNo || (await generateDocumentNo(Invoice, "invoiceNo", "INV"));
  payload.createdBy = req.user?._id;

  const invoice = await Invoice.create(payload);
  await upsertInvoiceLedger(invoice, req.user?._id);

  await logActivity({
    req,
    module: "Invoices",
    actionType: "Created",
    recordId: invoice._id,
    recordName: invoice.invoiceNo,
    description: "Invoice created and ledger updated",
  });

  res.status(201).json({ success: true, data: invoice });
});

const updateInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) {
    res.status(404);
    throw new Error("Invoice not found");
  }

  Object.assign(invoice, req.body);
  await invoice.save();
  await upsertInvoiceLedger(invoice, req.user?._id);

  await logActivity({
    req,
    module: "Invoices",
    actionType: "Updated",
    recordId: invoice._id,
    recordName: invoice.invoiceNo,
    description: "Invoice updated and ledger synced",
  });

  res.json({ success: true, data: invoice });
});

const deleteInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) {
    res.status(404);
    throw new Error("Invoice not found");
  }

  invoice.status = "Cancelled";
  invoice.paymentStatus = "Cancelled";
  await invoice.save();
  await upsertInvoiceLedger(invoice, req.user?._id);

  await logActivity({
    req,
    module: "Invoices",
    actionType: "Deleted",
    recordId: invoice._id,
    recordName: invoice.invoiceNo,
    description: "Invoice cancelled instead of hard deleted to preserve ledger history",
    riskLevel: "Medium",
  });

  res.json({ success: true, data: invoice });
});

const recordInvoicePayment = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) {
    res.status(404);
    throw new Error("Invoice not found");
  }

  const amount = Number(req.body.amount || req.body.paidAmount || 0);
  if (amount <= 0) {
    res.status(400);
    throw new Error("Payment amount must be greater than 0");
  }

  invoice.paidAmount = Number(invoice.paidAmount || 0) + amount;
  await invoice.save();
  await upsertInvoiceLedger(invoice, req.user?._id);

  const payment = await Payment.create({
    invoiceNo: invoice.invoiceNo,
    invoiceId: invoice._id,
    customerId: invoice.customerId,
    customer: invoice.customer,
    company: invoice.company,
    phone: invoice.phone,
    email: invoice.email,
    service: invoice.service,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    paymentDate: req.body.paymentDate || new Date().toISOString().slice(0, 10),
    totalAmount: invoice.totalAmount,
    paidAmount: amount,
    balanceDue: invoice.balanceDue,
    paymentMethod: req.body.paymentMethod || "Bank Transfer",
    referenceNo: req.body.referenceNo || "",
    status: invoice.paymentStatus,
    notes: req.body.notes || "",
    createdBy: req.user?._id,
  });

  await createPaymentLedger(payment, req.user?._id);

  await logActivity({
    req,
    module: "Payments",
    actionType: "Created",
    recordId: payment._id,
    recordName: payment.invoiceNo,
    description: `Payment of ${amount} recorded for invoice ${invoice.invoiceNo}`,
  });

  res.status(201).json({ success: true, data: { invoice, payment } });
});

module.exports = {
  ...base,
  createOne: createInvoice,
  updateOne: updateInvoice,
  deleteOne: deleteInvoice,
  recordInvoicePayment,
};
