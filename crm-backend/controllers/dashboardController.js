const asyncHandler = require("express-async-handler");
const Lead = require("../models/Lead");
const Customer = require("../models/Customer");
const FollowUp = require("../models/FollowUp");
const Deal = require("../models/Deal");
const Proposal = require("../models/Proposal");
const Invoice = require("../models/Invoice");
const Payment = require("../models/Payment");

// @desc Dashboard summary stats + chart data
// @route GET /api/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const [totalLeads, totalCustomers, pendingFollowUps, openDeals, openDealDocs, openInvoices, collected] = await Promise.all([
    Lead.countDocuments(),
    Customer.countDocuments({ status: "Active" }),
    FollowUp.countDocuments({ status: { $in: ["Pending", "Scheduled"] } }),
    Deal.find({ status: "Open" }),
    Proposal.countDocuments({ status: { $in: ["Draft", "Sent", "Accepted"] } }),
    Invoice.aggregate([
      { $match: { paymentStatus: { $in: ["Pending", "Partial", "Overdue"] } } },
      { $group: { _id: null, outstanding: { $sum: "$balanceDue" } } },
    ]),
    Payment.aggregate([
      { $match: { status: { $ne: "Cancelled" } } },
      { $group: { _id: null, revenue: { $sum: "$paidAmount" } } },
    ]),
  ]);

  const expectedRevenue = openDeals.reduce((sum, d) => sum + (d.amount || 0), 0);

  const [leadsBySource, dealsByStage, proposalsByStatus, revenueByMonth] = await Promise.all([
    Lead.aggregate([
      { $group: { _id: "$source", leads: { $sum: 1 } } },
      { $project: { _id: 0, source: "$_id", leads: 1 } },
    ]),
    Deal.aggregate([
      { $group: { _id: "$stage", value: { $sum: 1 }, amount: { $sum: "$amount" } } },
      { $project: { _id: 0, stage: "$_id", value: 1, amount: 1 } },
    ]),
    Proposal.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 }, value: { $sum: "$totalAmount" } } },
      { $project: { _id: 0, status: "$_id", count: 1, value: 1 } },
    ]),
    Payment.aggregate([
      {
        $group: {
          _id: { $substr: ["$paymentDate", 0, 7] },
          revenue: { $sum: "$paidAmount" },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, month: "$_id", revenue: 1 } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      stats: [
        { title: "Total Leads", value: totalLeads },
        { title: "Customers", value: totalCustomers },
        { title: "Pending Follow-ups", value: pendingFollowUps },
        { title: "Expected Revenue", value: expectedRevenue },
        { title: "Open Proposals", value: openDealDocs },
        { title: "Outstanding Invoices", value: openInvoices[0]?.outstanding || 0 },
        { title: "Collected Revenue", value: collected[0]?.revenue || 0 },
      ],
      leadsBySource,
      dealsByStage,
      proposalsByStatus,
      revenueByMonth,
    },
  });
});

module.exports = { getDashboard };
