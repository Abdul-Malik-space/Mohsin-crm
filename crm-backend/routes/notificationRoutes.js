const express = require("express");
const Notification = require("../models/Notification");
const NotificationRule = require("../models/NotificationRule");
const buildCrudRoutes = require("./routeFactory");

const router = express.Router();

router.use(
  "/rules",
  buildCrudRoutes(NotificationRule, "notifications", {
    moduleLabel: "Notification Rules",
    nameField: "name",
    searchFields: ["name", "trigger", "module"],
  })
);

router.use(
  "/",
  buildCrudRoutes(Notification, "notifications", {
    moduleLabel: "Notifications",
    nameField: "title",
    searchFields: ["title", "message", "module"],
  })
);

module.exports = router;
