const express = require("express");
const {
  getSettings,
  updateSettings,
  addPipelineStage,
  deletePipelineStage,
} = require("../controllers/settingsController");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(checkPermission("settings", "View"), getSettings)
  .put(checkPermission("settings", "Edit"), updateSettings);

router
  .route("/pipeline-stages")
  .post(checkPermission("settings", "Edit"), addPipelineStage);

router
  .route("/pipeline-stages/:stageId")
  .delete(checkPermission("settings", "Edit"), deletePipelineStage);

module.exports = router;
