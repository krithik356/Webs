const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // For Direct Messages
    channelId: { type: mongoose.Schema.Types.ObjectId, ref: "Channel" }, // For Channel Messages
    content: { type: String, required: true },
    type: { type: String, default: "text" }, // text, system, etc.
    seen: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Array of users who saw the message
    delivered: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Message = mongoose.model("Message", messageSchema);
module.exports = Message;
