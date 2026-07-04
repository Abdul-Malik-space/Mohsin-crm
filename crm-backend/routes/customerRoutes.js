const Customer = require("../models/Customer");
const buildCrudRoutes = require("./routeFactory");

module.exports = buildCrudRoutes(Customer, "customers", {
  moduleLabel: "Customers",
  nameField: "name",
  searchFields: ["name", "phone", "email", "company"],
});
