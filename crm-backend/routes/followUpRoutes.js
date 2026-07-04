const FollowUp = require("../models/FollowUp");
const buildCrudRoutes = require("./routeFactory");

module.exports = buildCrudRoutes(FollowUp, "followups", {
  moduleLabel: "Follow-ups",
  nameField: "client",
  searchFields: ["client", "phone", "email"],
});
