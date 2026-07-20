import express from "express"
import authMiddleware from "../middlewares/authMiddleware.js"
import MessageController from "../controllers/messageController.js"

const router = express.Router();

router.get("/:conversationId/messages", authMiddleware, MessageController.getMessages)
router.post("/:conversationId/clear-chat", authMiddleware, MessageController.clearChat)

export default router;