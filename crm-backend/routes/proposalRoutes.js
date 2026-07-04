const express = require("express");
const controller = require("../controllers/proposalController");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = express.Router();
router.use(protect);

router
  .route("/")
  .get(checkPermission("proposals", "View"), controller.getAll)
  .post(checkPermission("proposals", "Create"), controller.createOne);

router.put("/:id/status", checkPermission("proposals", "Edit"), controller.updateProposalStatus);
router.post("/:id/convert-to-invoice", checkPermission("proposals", "Convert"), controller.convertProposalToInvoice);

router
  .route("/:id")
  .get(checkPermission("proposals", "View"), controller.getOne)
  .put(checkPermission("proposals", "Edit"), controller.updateOne)
  .delete(checkPermission("proposals", "Delete"), controller.deleteOne);

module.exports = router;
