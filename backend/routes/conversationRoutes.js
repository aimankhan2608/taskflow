
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getConversations,
  createConversation,
  getMessages,
} = require("../controllers/conversationController");

router.use(protect);

router.get("/", getConversations);
router.post("/", createConversation);
router.get("/:id/messages", getMessages);

module.exports = router;
