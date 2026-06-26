const express = require("express");
const router = express.Router();
const { getChannels, createChannel, joinChannel } = require("../controllers/channelController");
const { protect } = require("../middleware/authMiddleware");

router.route("/").get(protect, getChannels).post(protect, createChannel);
router.route("/:id/join").post(protect, joinChannel);

module.exports = router;

