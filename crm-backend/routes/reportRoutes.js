const express = require("express");
const asyncHandler = require("express-async-handler");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");
const Lead = require("../models/Lead");
const Deal = require("../models/Deal");
const Proposal = require("../models/Proposal");
const Invoice = require("../models/Invoice");
const Payment = require("../models/Payment");
const Task = require("../models/Task");
const Customer = require("../models/Customer");
const LedgerClient = require("../models/LedgerClient");

const router = express.Router();
router.use(protect, checkPermission("reports", "View"));

router.get(
  "/sales",
  asyncHandler(async (req, res) => {
    const [leadsByStatus, dealsByStage, wonRevenue, proposalsByStatus] = await Promise.all([
      Lead.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Deal.aggregate([{ $group: { _id: "$stage", count: { $sum: 1 }, totalAmount: { $sum: "$amount" } } }]),
      Deal.aggregate([{ $match: { status: "Won" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
      Proposal.aggregate([{ $group: { _id: "$status", count: { $sum: 1 }, totalAmount: { $sum: "$totalAmount" } } }]),
    ]);

    res.json({
      success: true,
      data: {
        leadsByStatus,
        dealsByStage,
        proposalsByStatus,
        wonRevenue: wonRevenue[0]?.total || 0,
      },
    });
  })
);

router.get(
  "/financial",
  asyncHandler(async (req, res) => {
    const [invoiceTotals, paymentTotals, invoicesByStatus, ledgerTotals] = await Promise.all([
      Invoice.aggregate([
        { $match: { paymentStatus: { $ne: "Cancelled" } } },
        { $group: { _id: null, totalInvoiced: { $sum: "$totalAmount" }, totalPaidOnInvoices: { $sum: "$paidAmount" }, totalDue: { $sum: "$balanceDue" } } },
      ]),
      Payment.aggregate([
        { $match: { status: { $ne: "Cancelled" } } },
        { $group: { _id: null, totalCollected: { $sum: "$paidAmount" } } },
      ]),
      Invoice.aggregate([{ $group: { _id: "$paymentStatus", count: { $sum: 1 }, amount: { $sum: "$totalAmount" } } }]),
      LedgerClient.aggregate([{ $group: { _id: null, receivableBalance: { $sum: "$currentBalance" } } }]),
    ]);

    const totalInvoiced = invoiceTotals[0]?.totalInvoiced || 0;
    const totalCollected = paymentTotals[0]?.totalCollected || 0;

    res.json({
      success: true,
      data: {
        totalInvoiced,
        totalCollected,
        outstanding: invoiceTotals[0]?.totalDue || totalInvoiced - totalCollected,
        receivableBalance: ledgerTotals[0]?.receivableBalance || 0,
        byStatus: invoicesByStatus,
      },
    });
  })
);

router.get(
  "/productivity",
  asyncHandler(async (req, res) => {
    const [tasksByStatus, tasksByAssignee] = await Promise.all([
      Task.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Task.aggregate([{ $group: { _id: "$assigned", count: { $sum: 1 } } }]),
    ]);
    res.json({ success: true, data: { tasksByStatus, tasksByAssignee } });
  })
);

router.get(
  "/customers",
  asyncHandler(async (req, res) => {
    const [byStatus, totalLifetimeValue, paymentStatus] = await Promise.all([
      Customer.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Customer.aggregate([{ $group: { _id: null, total: { $sum: "$totalValue" } } }]),
      Customer.aggregate([{ $group: { _id: "$paymentStatus", count: { $sum: 1 }, totalValue: { $sum: "$totalValue" } } }]),
    ]);

    res.json({
      success: true,
      data: { byStatus, paymentStatus, totalLifetimeValue: totalLifetimeValue[0]?.total || 0 },
    });
  })
);

module.exports = router;
