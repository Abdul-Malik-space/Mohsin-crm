const asyncHandler = require("express-async-handler");
const Proposal = require("../models/Proposal");
const Invoice = require("../models/Invoice");
const buildCrudController = require("./crudControllerFactory");
const logActivity = require("../utils/logActivity");
const { generateDocumentNo } = require("../utils/numbering");
const { upsertInvoiceLedger } = require("../utils/ledgerHelpers");

const base = buildCrudController(Proposal, {
  moduleLabel: "Proposals",
  nameField: "proposalNo",
  searchFields: ["proposalNo", "title", "customer", "company", "service", "status"],
});

const createProposal = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  payload.proposalNo = payload.proposalNo || (await generateDocumentNo(Proposal, "proposalNo", "PROP"));
  payload.createdBy = req.user?._id;

  const proposal = await Proposal.create(payload);

  await logActivity({
    req,
    module: "Proposals",
    actionType: "Created",
    recordId: proposal._id,
    recordName: proposal.proposalNo,
    description: "Proposal created",
  });

  res.status(201).json({ success: true, data: proposal });
});

const updateProposal = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findById(req.params.id);
  if (!proposal) {
    res.status(404);
    throw new Error("Proposal not found");
  }

  Object.assign(proposal, req.body);
  if (req.body.status === "Sent" && !proposal.sentAt) proposal.sentAt = new Date();
  if (req.body.status === "Accepted" && !proposal.acceptedAt) proposal.acceptedAt = new Date();
  await proposal.save();

  await logActivity({
    req,
    module: "Proposals",
    actionType: "Updated",
    recordId: proposal._id,
    recordName: proposal.proposalNo,
    description: "Proposal updated",
  });

  res.json({ success: true, data: proposal });
});

const updateProposalStatus = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findById(req.params.id);
  if (!proposal) {
    res.status(404);
    throw new Error("Proposal not found");
  }

  const allowed = ["Draft", "Sent", "Accepted", "Rejected", "Expired"];
  const status = req.body.status;
  if (!allowed.includes(status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${allowed.join(", ")}`);
  }

  proposal.status = status;
  if (status === "Sent") proposal.sentAt = proposal.sentAt || new Date();
  if (status === "Accepted") proposal.acceptedAt = proposal.acceptedAt || new Date();
  await proposal.save();

  await logActivity({
    req,
    module: "Proposals",
    actionType: "Status Changed",
    recordId: proposal._id,
    recordName: proposal.proposalNo,
    description: `Proposal status changed to ${status}`,
  });

  res.json({ success: true, data: proposal });
});

const convertProposalToInvoice = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findById(req.params.id);
  if (!proposal) {
    res.status(404);
    throw new Error("Proposal not found");
  }

  if (proposal.convertedInvoiceId) {
    const existing = await Invoice.findById(proposal.convertedInvoiceId);
    return res.json({ success: true, data: { proposal, invoice: existing } });
  }

  const invoiceNo = req.body.invoiceNo || (await generateDocumentNo(Invoice, "invoiceNo", "INV"));
  const invoice = await Invoice.create({
    invoiceNo,
    title: req.body.title || proposal.title,
    proposalId: proposal._id,
    customerId: proposal.customerId,
    dealId: proposal.dealId,
    customer: proposal.customer,
    company: proposal.company,
    phone: proposal.phone,
    email: proposal.email,
    service: proposal.service,
    issueDate: req.body.issueDate || new Date().toISOString().slice(0, 10),
    dueDate: req.body.dueDate || "",
    currency: proposal.currency,
    items: proposal.items,
    subTotal: proposal.subTotal,
    discount: proposal.discount,
    taxRate: proposal.taxRate,
    taxAmount: proposal.taxAmount,
    totalAmount: proposal.totalAmount,
    paidAmount: Number(req.body.paidAmount || 0),
    notes: req.body.notes || `Converted from proposal ${proposal.proposalNo}`,
    createdBy: req.user?._id,
  });

  await upsertInvoiceLedger(invoice, req.user?._id);

  proposal.status = "Converted";
  proposal.convertedInvoiceId = invoice._id;
  proposal.acceptedAt = proposal.acceptedAt || new Date();
  await proposal.save();

  await logActivity({
    req,
    module: "Proposals",
    actionType: "Status Changed",
    recordId: proposal._id,
    recordName: proposal.proposalNo,
    description: `Proposal converted to invoice ${invoice.invoiceNo}`,
  });

  res.status(201).json({ success: true, data: { proposal, invoice } });
});

module.exports = {
  ...base,
  createOne: createProposal,
  updateOne: updateProposal,
  updateProposalStatus,
  convertProposalToInvoice,
};
