const express = require("express");
const controller = require("../controllers/paymentController");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = express.Router();
router.use(protect);

router
  .route("/")
  .get(checkPermission("payments", "View"), controller.getAll)
  .post(checkPermission("payments", "Create"), controller.createOne);

router
  .route("/:id")
  .get(checkPermission("payments", "View"), controller.getOne)
  .put(checkPermission("payments", "Edit"), controller.updateOne)
  .delete(checkPermission("payments", "Delete"), controller.deleteOne);

module.exports = router;
