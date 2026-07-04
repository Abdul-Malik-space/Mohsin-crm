const express = require("express");
const { getDashboard } = require("../controllers/dashboardController");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = express.Router();

router.get("/", protect, checkPermission("dashboard", "View"), getDashboard);

module.exports = router;
