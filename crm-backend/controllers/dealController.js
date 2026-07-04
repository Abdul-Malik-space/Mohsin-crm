const asyncHandler = require("express-async-handler");
const Deal = require("../models/Deal");
const Invoice = require("../models/Invoice");
const buildCrudController = require("./crudControllerFactory");
const logActivity = require("../utils/logActivity");
const { generateDocumentNo } = require("../utils/numbering");
const { upsertInvoiceLedger } = require("../utils/ledgerHelpers");

const base = buildCrudController(Deal, {
  moduleLabel: "Deals",
  nameField: "title",
  searchFields: ["title", "client", "company", "service", "stage", "status"],
});

const markWon = asyncHandler(async (req, res) => {
  const deal = await Deal.findById(req.params.id);
  if (!deal) {
    res.status(404);
    throw new Error("Deal not found");
  }

  deal.status = "Won";
  deal.stage = "Won";
  deal.probability = 100;
  deal.nextStep = req.body.nextStep || deal.nextStep || "Create invoice / start project";
  await deal.save();

  let invoice = null;
  if (req.body.createInvoice) {
    const invoiceNo = req.body.invoiceNo || (await generateDocumentNo(Invoice, "invoiceNo", "INV"));
    invoice = await Invoice.create({
      invoiceNo,
      title: req.body.title || deal.title,
      dealId: deal._id,
      customer: deal.client,
      company: deal.company,
      phone: deal.phone,
      email: deal.email,
      service: deal.service,
      issueDate: req.body.issueDate || new Date().toISOString().slice(0, 10),
      dueDate: req.body.dueDate || "",
      totalAmount: Number(req.body.totalAmount || deal.amount || 0),
      paidAmount: Number(req.body.paidAmount || 0),
      notes: req.body.invoiceNotes || `Invoice created from won deal: ${deal.title}`,
      createdBy: req.user?._id,
    });
    await upsertInvoiceLedger(invoice, req.user?._id);
  }

  await logActivity({
    req,
    module: "Deals",
    actionType: "Status Changed",
    recordId: deal._id,
    recordName: deal.title,
    description: "Deal marked as Won",
  });

  res.json({ success: true, data: { deal, invoice } });
});

const markLost = asyncHandler(async (req, res) => {
  const deal = await Deal.findById(req.params.id);
  if (!deal) {
    res.status(404);
    throw new Error("Deal not found");
  }

  deal.status = "Lost";
  deal.stage = "Lost";
  deal.probability = 0;
  deal.lossReason = req.body.lossReason || deal.lossReason || "";
  await deal.save();

  await logActivity({
    req,
    module: "Deals",
    actionType: "Status Changed",
    recordId: deal._id,
    recordName: deal.title,
    description: "Deal marked as Lost",
    riskLevel: "Medium",
  });

  res.json({ success: true, data: deal });
});

module.exports = { ...base, markWon, markLost };
