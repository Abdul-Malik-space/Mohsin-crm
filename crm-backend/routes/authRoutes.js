const express = require("express");
const { login, registerFirstAdmin, getMe, changePassword } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/login", login);
router.post("/register-first-admin", registerFirstAdmin);
router.get("/me", protect, getMe);
router.put("/change-password", protect, changePassword);

module.exports = router;
