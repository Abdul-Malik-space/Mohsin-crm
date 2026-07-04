const express = require("express");
const {
  getTeam,
  getTeamMember,
  inviteTeamMember,
  updateTeamMember,
  deleteTeamMember,
} = require("../controllers/teamController");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(checkPermission("team", "View"), getTeam)
  .post(checkPermission("team", "Create"), inviteTeamMember);

router
  .route("/:id")
  .get(checkPermission("team", "View"), getTeamMember)
  .put(checkPermission("team", "Edit"), updateTeamMember)
  .delete(checkPermission("team", "Delete"), deleteTeamMember);

module.exports = router;
