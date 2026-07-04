const express = require("express");
const { getRoles, getRole, createRole, updateRole, deleteRole } = require("../controllers/roleController");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(checkPermission("settings", "View"), getRoles)
  .post(checkPermission("settings", "Edit"), createRole);

router
  .route("/:id")
  .get(checkPermission("settings", "View"), getRole)
  .put(checkPermission("settings", "Edit"), updateRole)
  .delete(checkPermission("settings", "Edit"), deleteRole);

module.exports = router;
