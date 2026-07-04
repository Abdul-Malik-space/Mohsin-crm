const Service = require("../models/Service");
const buildCrudRoutes = require("./routeFactory");

module.exports = buildCrudRoutes(Service, "services", {
  moduleLabel: "Services",
  nameField: "name",
  searchFields: ["name", "sku", "category"],
});
