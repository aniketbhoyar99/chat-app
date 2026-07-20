import Message from "../models/Message.js"
import Conversation from "../models/Conversation.js";
import { getChatRoom } from "../socket/helpers.js";

class MessageController {
    static async getMessages(req, res) {
        try {
            const { conversationId } = req.params;
            const { cursor } = req.query;
            const limit = 20;

            const query = { conversation: conversationId };

            if (cursor) {
                query.createdAt = { $lt: new Date(cursor) };
            }

            let messages = await Message.find(query)
                .sort({ createdAt: -1 })
                .limit(limit)
                .populate("sender", "username")
                .lean();

            const nextCursor = messages.length > 0 ? messages[messages.length - 1].createdAt.toISOString() : null;
            messages = messages.reverse();
            res.json({
                messages,
                nextCursor,
                hasNext: messages.length === limit
            })
        } catch (error) {
            console.error("Error fetching messages", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    static async clearChat(req, res) {
        try {
            const { conversationId } = req.params;
            const conversation = await Conversation.findById(conversationId);
            if (!conversation) {
                return res.status(404).json({ message: "Conversation not found", status: 404 });
            }

            await Message.deleteMany({ conversation: conversationId });

            conversation.lastMessage = null;
            conversation.lastMessagePreview = null;
            await conversation.save();

            const io = req.io;
            const room = getChatRoom(conversation.participants[0], conversation.participants[1]);

            io.to(room).emit("conversation:chat-cleared", {
                conversationId
            });

            io.to(room).emit("conversation:update-conversation", {
                conversationId: conversation.id,
                lastMessage: null,
                unreadCounts: {
                    [conversation.participants[0].toString()]: 0,
                    [conversation.participants[1].toString()]: 0,
                },
            });

            res.json({ message: "Chat cleared successfully", status: 200 });
        } catch (error) {
            console.error("Error clearing chat:", error);
            res.status(500).json({ message: "Internal server error", status: 500 });
        }
    }
}

export default MessageController;