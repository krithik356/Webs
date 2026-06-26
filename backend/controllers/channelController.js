const Channel = require("../models/Channel");
const bcrypt = require("bcryptjs");

const getChannels = async (req, res) => {
  try {
    // Populate owner so frontend can show creator name; exclude password from response
    const channels = await Channel.find()
      .populate("owner", "name _id")
      .select("-password");
    res.json(channels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createChannel = async (req, res) => {
  const { name, description, type, password } = req.body;
  try {
    const channelExists = await Channel.findOne({ name });
    if (channelExists) {
      return res.status(400).json({ message: "Channel already exists" });
    }

    // Hash the password if this is a private channel with a password set
    let hashedPassword = "";
    if (type === "private" && password && password.trim()) {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(password, salt);
    }

    const channel = await Channel.create({
      name,
      description,
      type,
      owner: req.user._id,
      members: [req.user._id],
      password: hashedPassword,
    });

    // Populate owner before returning so frontend gets name immediately
    await channel.populate("owner", "name _id");

    // Return channel without password field
    const channelObj = channel.toObject();
    delete channelObj.password;

    res.status(201).json(channelObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const joinChannel = async (req, res) => {
  const { id } = req.params;
  const { password } = req.body;
  try {
    const channel = await Channel.findById(id).populate("owner", "name _id");
    if (!channel) {
      return res.status(404).json({ message: "Channel not found" });
    }

    // If the user is already a member, let them in
    const alreadyMember = channel.members.some(
      (m) => m.toString() === req.user._id.toString()
    );
    if (alreadyMember) {
      const channelObj = channel.toObject();
      delete channelObj.password;
      return res.json(channelObj);
    }

    // For private channels, verify the password
    if (channel.type === "private") {
      if (!channel.password) {
        return res.status(400).json({ message: "This channel has no password set" });
      }
      const isMatch = await bcrypt.compare(password || "", channel.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Incorrect password" });
      }
    }

    // Add user to members
    channel.members.push(req.user._id);
    await channel.save();

    const channelObj = channel.toObject();
    delete channelObj.password;
    res.json(channelObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getChannels, createChannel, joinChannel };

