
const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const User = require("../models/User");

// GET /api/conversations
exports.getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate("participants", "name email avatar isOnline lastSeen")
      .populate({
        path: "lastMessage",
        populate: {
          path: "sender",
          select: "name avatar",
        },
      })
      .populate("project", "name color")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      conversations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// POST /api/conversations
exports.createConversation = async (req, res) => {
  try {
    const { type, name, participantIds, projectId } = req.body;

    if (!["direct", "group", "project"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation type",
      });
    }

    let participants = [
      req.user._id.toString(),
      ...(Array.isArray(participantIds) ? participantIds : []),
    ];

    participants = [...new Set(participants)];

    if (
      participants.some((id) => !mongoose.isValidObjectId(id))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid participant ID",
      });
    }

    const users = await User.find({
      _id: { $in: participants },
    }).select("_id");

    if (users.length !== participants.length) {
      return res.status(400).json({
        success: false,
        message: "One or more users do not exist",
      });
    }

    // Prevent duplicate direct conversations
    if (type === "direct") {
      if (participants.length !== 2) {
        return res.status(400).json({
          success: false,
          message: "Direct conversations require exactly two users",
        });
      }

      const existing = await Conversation.findOne({
        type: "direct",
        participants: { $all: participants, $size: 2 },
      })
        .populate("participants", "name email avatar isOnline");

      if (existing) {
        return res.status(200).json({
          success: true,
          conversation: existing,
          existing: true,
        });
      }
    }

    // Project conversations must use actual project members
    if (type === "project") {
      const Project = require("../models/Project");

      if (!projectId || !mongoose.isValidObjectId(projectId)) {
        return res.status(400).json({
          success: false,
          message: "Valid project ID is required",
        });
      }

      const project = await Project.findById(projectId);

      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      const allowedIds = [
        project.owner.toString(),
        ...project.members.map((member) => member.toString()),
      ];

      if (!allowedIds.includes(req.user._id.toString())) {
        return res.status(403).json({
          success: false,
          message: "You are not a member of this project",
        });
      }

      participants = [...new Set(allowedIds)];
    }

    if (type === "group" && participants.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Group conversations require at least three users",
      });
    }

    const conversation = await Conversation.create({
      type,
      name: type === "direct" ? undefined : name?.trim() || "New group",
      participants,
      project: type === "project" ? projectId : undefined,
      createdBy: req.user._id,
    });

    const populated = await Conversation.findById(conversation._id)
      .populate("participants", "name email avatar isOnline")
      .populate("project", "name color");

    res.status(201).json({
      success: true,
      conversation: populated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET /api/conversations/:id/messages
exports.getMessages = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findOne({
      _id: id,
      participants: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found or access denied",
      });
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 30));

    const messages = await Message.find({
      conversation: id,
    })
      .populate("sender", "name email avatar")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      messages: messages.reverse(),
      page,
      limit,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
