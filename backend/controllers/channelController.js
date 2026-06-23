const Channel = require("../models/Channel");

const getChannels = async (req, res) => {
  try {
    const channels = await Channel.find();
    res.json(channels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createChannel = async (req, res) => {
  const { name, description, type } = req.body;
  try {
    const channelExists = await Channel.findOne({ name });
    if (channelExists) {
      return res.status(400).json({ message: "Channel already exists" });
    }
    const channel = await Channel.create({
      name,
      description,
      type,
      owner: req.user._id,
      members: [req.user._id],
    });
    res.status(201).json(channel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getChannels, createChannel };
