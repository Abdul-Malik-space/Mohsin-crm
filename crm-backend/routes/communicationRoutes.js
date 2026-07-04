const asyncHandler = require("express-async-handler");
const Communication = require("../models/Communication");
const buildCrudRoutes = require("./routeFactory");
const { protect } = require("../middleware/auth");
const checkPermission = require("../middleware/permission");

const router = buildCrudRoutes(Communication, "communications", {
  moduleLabel: "Communications",
  nameField: "subject",
  searchFields: ["subject", "contactName", "contactEmail"],
});

// Reply / add a message to a conversation thread
router.post(
  "/:id/messages",
  protect,
  checkPermission("communications", "Edit"),
  asyncHandler(async (req, res) => {
    const thread = await Communication.findById(req.params.id);
    if (!thread) {
      res.status(404);
      throw new Error("Conversation not found");
    }
    thread.messages.push({
      sender: req.user.name,
      direction: req.body.direction || "Outbound",
      text: req.body.text,
    });
    await thread.save();
    res.status(201).json({ success: true, data: thread });
  })
);

module.exports = router;
