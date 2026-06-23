const express = require("express");
const router = express.Router();
const { getChannelMessages } = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");

router.route("/channel/:channelId").get(protect, getChannelMessages);

module.exports = router;
