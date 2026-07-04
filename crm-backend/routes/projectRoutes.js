const Project = require("../models/Project");
const buildCrudRoutes = require("./routeFactory");

module.exports = buildCrudRoutes(Project, "projects", {
  moduleLabel: "Projects",
  nameField: "title",
  searchFields: ["title", "client", "projectCode"],
});
