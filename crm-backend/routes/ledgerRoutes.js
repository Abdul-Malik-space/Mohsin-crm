const express = require("express");
const { clientCrud, transactionCrud, getClientStatement, recalcClient } = require("../controllers/ledgerController");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = express.Router();
router.use(protect);

router.get("/clients/:clientId/statement", checkPermission("ledger", "View"), getClientStatement);
router.post("/clients/:clientId/recalculate", checkPermission("ledger", "Reconcile"), recalcClient);

router
  .route("/clients")
  .get(checkPermission("ledger", "View"), clientCrud.getAll)
  .post(checkPermission("ledger", "Create"), clientCrud.createOne);

router
  .route("/clients/:id")
  .get(checkPermission("ledger", "View"), clientCrud.getOne)
  .put(checkPermission("ledger", "Edit"), clientCrud.updateOne)
  .delete(checkPermission("ledger", "Delete"), clientCrud.deleteOne);

router
  .route("/transactions")
  .get(checkPermission("ledger", "View"), transactionCrud.getAll)
  .post(checkPermission("ledger", "Create"), transactionCrud.createOne);

router
  .route("/transactions/:id")
  .get(checkPermission("ledger", "View"), transactionCrud.getOne)
  .put(checkPermission("ledger", "Edit"), transactionCrud.updateOne)
  .delete(checkPermission("ledger", "Delete"), transactionCrud.deleteOne);

module.exports = router;
