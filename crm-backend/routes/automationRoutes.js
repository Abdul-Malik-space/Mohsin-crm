const Automation = require("../models/Automation");
const buildCrudRoutes = require("./routeFactory");

module.exports = buildCrudRoutes(Automation, "automations", {
  moduleLabel: "Automations",
  nameField: "name",
  searchFields: ["name", "module", "actionType"],
});
