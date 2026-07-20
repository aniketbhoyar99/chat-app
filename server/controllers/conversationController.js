import Conversation from "../models/Conversation.js";
import Friendship from "../models/Friendship.js";
import User from "../models/User.js";
import SessionService from "../services/SessionService.js";

// Helper function to find friendships
const getUserFriendships = async (userId) => {
  return await Friendship.find({
    $or: [{ requester: userId }, { recipient: userId }],
  })
    .populate([
      { path: "requester", select: "id fullName username connectCode" },
      { path: "recipient", select: "id fullName username connectCode" },
    ])
    .lean();
};

// Helper function to get friend from friendship
const getFriendFromFriendship = (friendship, userId) => {
  const isRequester = friendship.requester._id.toString() === userId.toString();
  return isRequester ? friendship.recipient : friendship.requester;
};

// Helper function to build conversation response
const buildConversationResponse = async (friendship, userId, conversation) => {
  const friend = getFriendFromFriendship(friendship, userId);

  return {
    conversationId: conversation?.id || null,
    lastMessage: conversation?.lastMessagePreview || null,
    unreadCounts: {
      [friendship.requester._id.toString()]:
        conversation?.unreadCounts.get(friendship.requester._id.toString()) ||
        0,
      [friendship.recipient._id.toString()]:
        conversation?.unreadCounts.get(friendship.recipient._id.toString()) ||
        0,
    },
    friend: {
      id: friend._id.toString(),
      username: friend.username,
      fullName: friend.fullName,
      connectCode: friend.connectCode,
      online: await SessionService.isUserOnline(friend._id.toString()),
    },
  };
};

class ConversationController {
  static async checkConnectCode(req, res) {
    try {
      const userId = req?.user?._id;
      const { connectCode } = req.query;

      if (!connectCode) {
        return res.status(400).json({ message: "Connect code is required" });
      }

      const friend = await User.findOne({ connectCode });

      if (!friend || friend._id.toString() === userId?.toString()) {
        return res.status(400).json({ message: "Invalid connect ID" });
      }

      const existingFriendship = await Friendship.findOne({
        $or: [
          { requester: userId, recipient: friend._id },
          { requester: friend._id, recipient: userId },
        ],
      });

      if (existingFriendship) {
        return res.status(400).json({ message: "Friendship already exists" });
      }

      res.json({
        success: true,
        message: "Connect ID is valid",
      });
    } catch (error) {
      console.error("Error checking connect code:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }

  static async getConversations(req, res) {
    try {
      const userId = req.user._id;

      const friendships = await getUserFriendships(userId);

      if (!friendships.length) {
        return res.json({ data: [] });
      }

      // Extract friend IDs
      const friendIds = friendships.map((friendship) => {
        const friend = getFriendFromFriendship(friendship, userId);
        return friend._id.toString();
      });

      // Get conversations where user is a participant and size is 2
      // Then filter to only include conversations with friends
      const allConversations = await Conversation.find({
        participants: {
          $all: [userId],
          $size: 2,
        },
      });

      // Filter to only conversations with friends
      const conversations = allConversations.filter((conversation) => {
        const otherParticipant = conversation.participants.find(
          (p) => p.toString() !== userId.toString()
        );
        return (
          otherParticipant && friendIds.includes(otherParticipant.toString())
        );
      });

      // Create conversations map for quick lookup
      const conversationsMap = new Map();
      conversations.forEach((conversation) => {
        const friendId = conversation.participants.find(
          (p) => p.toString() !== userId.toString()
        );
        if (friendId) {
          conversationsMap.set(friendId.toString(), conversation);
        }
      });

      // Build response data
      const conversationsData = await Promise.all(
        friendships.map(async (friendship) => {
          const friend = getFriendFromFriendship(friendship, userId);
          const conversation = conversationsMap.get(friend._id.toString());
          return buildConversationResponse(friendship, userId, conversation);
        })
      );

      res.json({ data: conversationsData });
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
}

export default ConversationController;
