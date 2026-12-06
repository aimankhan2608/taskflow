
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const User = require("../models/User");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

module.exports = (io) => {
  // Authenticate every socket connection using JWT
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.user._id.toString();

    console.log(`Authenticated chat user connected: ${userId}`);

    // Join a conversation only if the user is a participant
    socket.on("join_conversation", async ({ conversationId }, callback) => {
      try {
        if (!mongoose.isValidObjectId(conversationId)) {
          return callback?.({
            success: false,
            message: "Invalid conversation ID",
          });
        }

        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.user._id,
        });

        if (!conversation) {
          return callback?.({
            success: false,
            message: "Conversation not found or access denied",
          });
        }

        const roomId = conversation._id.toString();

        socket.join(roomId);

        callback?.({
          success: true,
          conversationId: roomId,
        });
      } catch (error) {
        console.error("Join conversation error:", error.message);

        callback?.({
          success: false,
          message: "Unable to join conversation",
        });
      }
    });

    // Send and persist a message
    socket.on("send_message", async (data, callback) => {
      try {
        const { conversationId, content } = data || {};

        if (
          !mongoose.isValidObjectId(conversationId) ||
          typeof content !== "string" ||
          !content.trim() ||
          content.trim().length > 5000
        ) {
          return callback?.({
            success: false,
            message: "Invalid message",
          });
        }

        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.user._id,
        });

        if (!conversation) {
          return callback?.({
            success: false,
            message: "Conversation access denied",
          });
        }

        const roomId = conversation._id.toString();

        if (!socket.rooms.has(roomId)) {
          return callback?.({
            success: false,
            message: "Join the conversation first",
          });
        }

        const message = await Message.create({
          conversation: conversation._id,
          sender: socket.user._id,
          content: content.trim(),
          messageType: "text",
          readBy: [socket.user._id],
        });

        conversation.lastMessage = message._id;
        await conversation.save();

        const populatedMessage = await Message.findById(message._id)
          .populate("sender", "name email avatar");

        io.to(roomId).emit("receive_message", populatedMessage);

        callback?.({
          success: true,
          messageId: message._id,
        });
      } catch (error) {
        console.error("Send message error:", error.message);

        callback?.({
          success: false,
          message: "Message could not be sent",
        });
      }
    });

    // Typing indicator
    socket.on("typing", async ({ conversationId }) => {
      if (!mongoose.isValidObjectId(conversationId)) return;

      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.user._id,
      });

      if (!conversation) return;

      const roomId = conversation._id.toString();

      if (!socket.rooms.has(roomId)) return;

      socket.to(roomId).emit("user_typing", {
        userId,
        name: socket.user.name,
      });
    });

    socket.on("stop_typing", async ({ conversationId }) => {
      if (!mongoose.isValidObjectId(conversationId)) return;

      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.user._id,
      });

      if (!conversation) return;

      const roomId = conversation._id.toString();

      if (!socket.rooms.has(roomId)) return;

      socket.to(roomId).emit("user_stop_typing", {
        userId,
      });
    });

    // Mark messages as read
    socket.on("mark_read", async ({ conversationId }, callback) => {
      try {
        if (!mongoose.isValidObjectId(conversationId)) {
          return callback?.({ success: false });
        }

        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.user._id,
        });

        if (!conversation) {
          return callback?.({ success: false });
        }

        const roomId = conversation._id.toString();

        if (!socket.rooms.has(roomId)) {
          return callback?.({ success: false });
        }

        const result = await Message.updateMany(
          {
            conversation: conversation._id,
            sender: { $ne: socket.user._id },
            readBy: { $ne: socket.user._id },
          },
          {
            $addToSet: { readBy: socket.user._id },
          }
        );

        io.to(roomId).emit("messages_read", {
          conversationId: roomId,
          userId,
          modifiedCount: result.modifiedCount,
        });

        callback?.({ success: true });
      } catch (error) {
        console.error("Read receipt error:", error.message);

        callback?.({ success: false });
      }
    });

    socket.on("disconnect", () => {
      console.log(`Chat user disconnected: ${userId}`);
    });
  });
};
