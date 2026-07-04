const express = require("express");
const controller = require("../controllers/dealController");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = express.Router();
router.use(protect);

router
  .route("/")
  .get(checkPermission("deals", "View"), controller.getAll)
  .post(checkPermission("deals", "Create"), controller.createOne);

router.put("/:id/won", checkPermission("deals", "Won/Lost"), controller.markWon);
router.put("/:id/lost", checkPermission("deals", "Won/Lost"), controller.markLost);

router
  .route("/:id")
  .get(checkPermission("deals", "View"), controller.getOne)
  .put(checkPermission("deals", "Edit"), controller.updateOne)
  .delete(checkPermission("deals", "Delete"), controller.deleteOne);

module.exports = router;
