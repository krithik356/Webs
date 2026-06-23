const Message = require("../models/Message");

const getChannelMessages = async (req, res) => {
  try {
    const messages = await Message.find({ channelId: req.params.channelId })
      .populate("sender", "name username avatar")
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getChannelMessages };
