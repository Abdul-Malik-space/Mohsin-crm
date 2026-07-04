const express = require("express");
const router = express.Router();

router.use("/auth", require("./authRoutes"));
router.use("/roles", require("./roleRoutes"));
router.use("/team", require("./teamRoutes"));
router.use("/settings", require("./settingsRoutes"));
router.use("/dashboard", require("./dashboardRoutes"));

router.use("/leads", require("./leadRoutes"));
router.use("/customers", require("./customerRoutes"));
router.use("/followups", require("./followUpRoutes"));
router.use("/deals", require("./dealRoutes"));
router.use("/proposals", require("./proposalRoutes"));
router.use("/invoices", require("./invoiceRoutes"));
router.use("/payments", require("./paymentRoutes"));
router.use("/ledger", require("./ledgerRoutes"));
router.use("/projects", require("./projectRoutes"));
router.use("/tasks", require("./taskRoutes"));
router.use("/calendar", require("./calendarRoutes"));
router.use("/documents", require("./documentRoutes"));
router.use("/services", require("./serviceRoutes"));
router.use("/communications", require("./communicationRoutes"));
router.use("/reports", require("./reportRoutes"));
router.use("/automations", require("./automationRoutes"));
router.use("/notifications", require("./notificationRoutes"));
router.use("/activitylogs", require("./activityLogRoutes"));

module.exports = router;
