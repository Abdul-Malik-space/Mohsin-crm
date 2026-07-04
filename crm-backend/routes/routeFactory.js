const express = require("express");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");
const buildCrudController = require("../controllers/crudControllerFactory");

// moduleKey must match a key in Role permissions map (e.g. "leads")
// actions: which permission string is required for each verb (defaults follow Settings.jsx convention)
function buildCrudRoutes(Model, moduleKey, options = {}) {
  const router = express.Router();
  const { getAll, getOne, createOne, updateOne, deleteOne } = buildCrudController(Model, options);

  router.use(protect);

  router
    .route("/")
    .get(checkPermission(moduleKey, "View"), getAll)
    .post(checkPermission(moduleKey, "Create"), createOne);

  router
    .route("/:id")
    .get(checkPermission(moduleKey, "View"), getOne)
    .put(checkPermission(moduleKey, "Edit"), updateOne)
    .delete(checkPermission(moduleKey, "Delete"), deleteOne);

  return router;
}

module.exports = buildCrudRoutes;
