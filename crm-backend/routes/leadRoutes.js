const express = require("express");
const controller = require("../controllers/leadController");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(checkPermission("leads", "View"), controller.getAll)
  .post(checkPermission("leads", "Create"), controller.createOne);

router.post("/:id/convert", checkPermission("leads", "Convert"), controller.convertLead);
router.patch("/:id/convert", checkPermission("leads", "Convert"), controller.convertLead);

router
  .route("/:id")
  .get(checkPermission("leads", "View"), controller.getOne)
  .put(checkPermission("leads", "Edit"), controller.updateOne)
  .delete(checkPermission("leads", "Delete"), controller.deleteOne);

module.exports = router;