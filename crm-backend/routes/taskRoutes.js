const Task = require("../models/Task");
const buildCrudRoutes = require("./routeFactory");

module.exports = buildCrudRoutes(Task, "tasks", {
  moduleLabel: "Tasks",
  nameField: "title",
  searchFields: ["title", "assigned", "client"],
});
