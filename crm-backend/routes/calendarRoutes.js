const CalendarEvent = require("../models/CalendarEvent");
const buildCrudRoutes = require("./routeFactory");

module.exports = buildCrudRoutes(CalendarEvent, "calendar", {
  moduleLabel: "Calendar",
  nameField: "title",
  searchFields: ["title", "relatedName", "location"],
});
