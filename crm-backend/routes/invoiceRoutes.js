const express = require("express");
const controller = require("../controllers/invoiceController");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = express.Router();
router.use(protect);

router
  .route("/")
  .get(checkPermission("invoices", "View"), controller.getAll)
  .post(checkPermission("invoices", "Create"), controller.createOne);

router.post("/:id/payments", checkPermission("payments", "Create"), controller.recordInvoicePayment);

router
  .route("/:id")
  .get(checkPermission("invoices", "View"), controller.getOne)
  .put(checkPermission("invoices", "Edit"), controller.updateOne)
  .delete(checkPermission("invoices", "Delete"), controller.deleteOne);

module.exports = router;
