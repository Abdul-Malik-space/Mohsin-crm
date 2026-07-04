const express = require("express");
const asyncHandler = require("express-async-handler");
const ActivityLog = require("../models/ActivityLog");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = express.Router();

router.get(
  "/",
  protect,
  checkPermission("activitylogs", "View"),
  asyncHandler(async (req, res) => {
    const { search, module, actionType, status, riskLevel, user, page = 1, limit = 50 } = req.query;
    const query = {};
    if (module) query.module = module;
    if (actionType) query.actionType = actionType;
    if (status) query.status = status;
    if (riskLevel) query.riskLevel = riskLevel;
    if (user) query.user = user;
    if (search) {
      query.$or = [
        { description: { $regex: search, $options: "i" } },
        { recordName: { $regex: search, $options: "i" } },
      ];
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.max(parseInt(limit, 10) || 50, 1);

    const [logs, total] = await Promise.all([
      ActivityLog.find(query)
        .sort("-timestamp")
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      ActivityLog.countDocuments(query),
    ]);

    res.json({ success: true, count: logs.length, total, page: pageNum, data: logs });
  })
);

module.exports = router;
