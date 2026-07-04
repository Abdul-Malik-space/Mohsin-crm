const asyncHandler = require("express-async-handler");
const LedgerClient = require("../models/LedgerClient");
const LedgerTransaction = require("../models/LedgerTransaction");
const buildCrudController = require("./crudControllerFactory");
const logActivity = require("../utils/logActivity");
const { recalcLedgerClientBalance } = require("../utils/ledgerHelpers");

const clientCrud = buildCrudController(LedgerClient, {
  moduleLabel: "Ledger Client",
  nameField: "name",
  searchFields: ["name", "company", "email", "phone"],
});

const transactionCrud = buildCrudController(LedgerTransaction, {
  moduleLabel: "Ledger Transaction",
  nameField: "reference",
  searchFields: ["reference", "description", "status", "type"],
});

const createTransaction = asyncHandler(async (req, res) => {
  const payload = { ...req.body, createdBy: req.user?._id };
  const item = await LedgerTransaction.create(payload);
  await recalcLedgerClientBalance(item.clientId);

  await logActivity({
    req,
    module: "Ledger",
    actionType: "Created",
    recordId: item._id,
    recordName: item.reference || item._id,
    description: "Ledger transaction created and balance recalculated",
  });

  res.status(201).json({ success: true, data: item });
});

const updateTransaction = asyncHandler(async (req, res) => {
  const item = await LedgerTransaction.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error("Ledger transaction not found");
  }

  const oldClientId = item.clientId;
  Object.assign(item, req.body);
  await item.save();
  await recalcLedgerClientBalance(oldClientId);
  if (String(oldClientId) !== String(item.clientId)) await recalcLedgerClientBalance(item.clientId);

  await logActivity({
    req,
    module: "Ledger",
    actionType: "Updated",
    recordId: item._id,
    recordName: item.reference || item._id,
    description: "Ledger transaction updated and balance recalculated",
  });

  res.json({ success: true, data: item });
});

const deleteTransaction = asyncHandler(async (req, res) => {
  const item = await LedgerTransaction.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error("Ledger transaction not found");
  }

  const clientId = item.clientId;
  await item.deleteOne();
  await recalcLedgerClientBalance(clientId);

  await logActivity({
    req,
    module: "Ledger",
    actionType: "Deleted",
    recordId: req.params.id,
    recordName: item.reference || req.params.id,
    description: "Ledger transaction deleted and balance recalculated",
    riskLevel: "Medium",
  });

  res.json({ success: true, data: {} });
});

const getClientStatement = asyncHandler(async (req, res) => {
  const client = await LedgerClient.findById(req.params.clientId);
  if (!client) {
    res.status(404);
    throw new Error("Ledger client not found");
  }

  const transactions = await LedgerTransaction.find({ clientId: client._id })
    .sort({ date: 1, createdAt: 1 })
    .populate("invoiceId paymentId");

  let runningBalance = Number(client.openingBalance || 0);
  const statement = transactions.map((tx) => {
    runningBalance += Number(tx.debit || 0) - Number(tx.credit || 0);
    return { ...tx.toObject(), runningBalance };
  });

  await recalcLedgerClientBalance(client._id);
  const freshClient = await LedgerClient.findById(client._id);

  res.json({ success: true, data: { client: freshClient, transactions: statement } });
});

const recalcClient = asyncHandler(async (req, res) => {
  const client = await recalcLedgerClientBalance(req.params.clientId);
  if (!client) {
    res.status(404);
    throw new Error("Ledger client not found");
  }
  res.json({ success: true, data: client });
});

module.exports = {
  clientCrud,
  transactionCrud: {
    ...transactionCrud,
    createOne: createTransaction,
    updateOne: updateTransaction,
    deleteOne: deleteTransaction,
  },
  getClientStatement,
  recalcClient,
};
