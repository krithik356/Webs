const Message = require("../models/Message");
const User = require("../models/User");

const setupSocket = (io) => {
  const users = new Map(); // socket.id -> userId
  const onlineUsers = new Set(); // set of userIds

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("connect-user", async (userId) => {
      users.set(socket.id, userId);
      onlineUsers.add(userId);
      await User.findByIdAndUpdate(userId, { onlineStatus: true });
      io.emit("user-online", userId);
    });

    socket.on("join-channel", (channelId) => {
      socket.join(channelId);
    });

    socket.on("leave-channel", (channelId) => {
      socket.leave(channelId);
    });

    socket.on("send-message", async (data) => {
      try {
        const { channelId, content, senderId } = data;
        
        const message = await Message.create({
          sender: senderId,
          channelId: channelId,
          content: content
        });

        const populatedMessage = await message.populate("sender", "name username avatar");
        io.to(channelId).emit("receive-message", populatedMessage);
      } catch (error) {
        console.error("Error saving message:", error);
      }
    });

    socket.on("typing-start", ({ channelId, username }) => {
      socket.to(channelId).emit("typing", { username, isTyping: true });
    });

    socket.on("typing-stop", ({ channelId, username }) => {
      socket.to(channelId).emit("typing", { username, isTyping: false });
    });

    socket.on("disconnect", async () => {
      console.log("User disconnected:", socket.id);
      const userId = users.get(socket.id);
      if (userId) {
        onlineUsers.delete(userId);
        users.delete(socket.id);
        await User.findByIdAndUpdate(userId, { onlineStatus: false, lastSeen: new Date() });
        io.emit("user-offline", userId);
      }
    });
  });
};

module.exports = setupSocket;
