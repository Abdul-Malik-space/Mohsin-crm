const LedgerClient = require("../models/LedgerClient");
const LedgerTransaction = require("../models/LedgerTransaction");

const todayString = () => new Date().toISOString().slice(0, 10);

const findOrCreateLedgerClient = async ({ customerId, name, company, email, phone, owner, createdBy }) => {
  const query = [];
  if (customerId) query.push({ customerId });
  if (email) query.push({ email: String(email).toLowerCase() });
  if (phone) query.push({ phone });

  let client = null;
  if (query.length) client = await LedgerClient.findOne({ $or: query });

  if (!client) {
    client = await LedgerClient.create({
      customerId,
      name: name || "Unnamed Customer",
      company: company || "",
      email: email ? String(email).toLowerCase() : "",
      phone: phone || "",
      owner: owner || "Admin User",
      createdBy,
    });
  } else {
    let changed = false;
    if (customerId && !client.customerId) { client.customerId = customerId; changed = true; }
    if (name && client.name !== name) { client.name = name; changed = true; }
    if (company !== undefined && client.company !== company) { client.company = company; changed = true; }
    if (email && client.email !== String(email).toLowerCase()) { client.email = String(email).toLowerCase(); changed = true; }
    if (phone && client.phone !== phone) { client.phone = phone; changed = true; }
    if (changed) await client.save();
  }

  return client;
};

const recalcLedgerClientBalance = async (clientId) => {
  if (!clientId) return null;
  const client = await LedgerClient.findById(clientId);
  if (!client) return null;

  const totals = await LedgerTransaction.aggregate([
    { $match: { clientId: client._id, status: { $ne: "Cancelled" } } },
    {
      $group: {
        _id: null,
        totalDebit: { $sum: "$debit" },
        totalCredit: { $sum: "$credit" },
        lastDate: { $max: "$createdAt" },
      },
    },
  ]);

  const totalDebit = totals[0]?.totalDebit || 0;
  const totalCredit = totals[0]?.totalCredit || 0;
  client.totalDebit = totalDebit;
  client.totalCredit = totalCredit;
  client.currentBalance = Number(client.openingBalance || 0) + totalDebit - totalCredit;
  client.lastTransactionAt = totals[0]?.lastDate || client.lastTransactionAt;
  await client.save();
  return client;
};

const upsertInvoiceLedger = async (invoice, userId) => {
  const client = await findOrCreateLedgerClient({
    customerId: invoice.customerId,
    name: invoice.customer,
    company: invoice.company,
    email: invoice.email,
    phone: invoice.phone,
    owner: "Admin User",
    createdBy: userId || invoice.createdBy,
  });

  let tx = invoice.ledgerTransactionId
    ? await LedgerTransaction.findById(invoice.ledgerTransactionId)
    : await LedgerTransaction.findOne({ invoiceId: invoice._id, type: "Invoice" });

  const payload = {
    clientId: client._id,
    customerId: invoice.customerId,
    invoiceId: invoice._id,
    date: invoice.issueDate || todayString(),
    dueDate: invoice.dueDate || "",
    type: "Invoice",
    reference: invoice.invoiceNo,
    description: invoice.title || `Invoice ${invoice.invoiceNo}`,
    debit: Number(invoice.totalAmount || 0),
    credit: 0,
    balanceDue: Number(invoice.balanceDue || 0),
    method: "—",
    status: invoice.paymentStatus || "Pending",
    source: "Invoice",
    createdBy: userId || invoice.createdBy,
  };

  if (!tx) tx = await LedgerTransaction.create(payload);
  else {
    Object.assign(tx, payload);
    await tx.save();
  }

  if (String(invoice.ledgerClientId || "") !== String(client._id) || String(invoice.ledgerTransactionId || "") !== String(tx._id)) {
    invoice.ledgerClientId = client._id;
    invoice.ledgerTransactionId = tx._id;
    await invoice.save();
  }

  await recalcLedgerClientBalance(client._id);
  return { client, tx };
};

const createPaymentLedger = async (payment, userId) => {
  const client = await findOrCreateLedgerClient({
    customerId: payment.customerId,
    name: payment.customer,
    company: payment.company,
    email: payment.email,
    phone: payment.phone,
    owner: "Admin User",
    createdBy: userId || payment.createdBy,
  });

  let tx = payment.ledgerTransactionId ? await LedgerTransaction.findById(payment.ledgerTransactionId) : null;

  const payload = {
    clientId: client._id,
    customerId: payment.customerId,
    invoiceId: payment.invoiceId,
    paymentId: payment._id,
    date: payment.paymentDate || payment.issueDate || todayString(),
    dueDate: payment.dueDate || "",
    type: "Payment",
    reference: payment.referenceNo || payment.invoiceNo,
    description: `Payment received for ${payment.invoiceNo}`,
    debit: 0,
    credit: Number(payment.paidAmount || 0),
    balanceDue: Number(payment.balanceDue || 0),
    method: payment.paymentMethod || "—",
    status: Number(payment.balanceDue || 0) <= 0 ? "Paid" : "Partial",
    source: "Payment",
    createdBy: userId || payment.createdBy,
  };

  if (!tx) tx = await LedgerTransaction.create(payload);
  else {
    Object.assign(tx, payload);
    await tx.save();
  }

  if (String(payment.ledgerClientId || "") !== String(client._id) || String(payment.ledgerTransactionId || "") !== String(tx._id)) {
    payment.ledgerClientId = client._id;
    payment.ledgerTransactionId = tx._id;
    await payment.save();
  }

  await recalcLedgerClientBalance(client._id);
  return { client, tx };
};

module.exports = {
  todayString,
  findOrCreateLedgerClient,
  recalcLedgerClientBalance,
  upsertInvoiceLedger,
  createPaymentLedger,
};
