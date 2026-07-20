import { getLinkPreview } from "link-preview-js";

import Friendship from "../models/Friendship.js";
import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

import { getChatRoom } from "./helpers.js";
import SessionService from "../services/SessionService.js";
import { uploadAudioToCloudinary } from "../utils/cloudinaryUpload.js";

// Helper function to find friendship (DRY principle)
const findFriendship = async (userId1, userId2) => {
  return await Friendship.findOne({
    $or: [
      { requester: userId1, recipient: userId2 },
      { requester: userId2, recipient: userId1 },
    ],
  });
};

// Helper function to get friend from friendship
const getFriendFromFriendship = (friendship, userId) => {
  const isRequester = friendship.requester._id.toString() === userId.toString();
  return isRequester ? friendship.recipient : friendship.requester;
};

// Helper function to validate friendship exists
const validateFriendship = async (userId, friendId) => {
  const friendship = await findFriendship(userId, friendId);
  if (!friendship) {
    throw new Error("No friendship found");
  }
  return friendship;
};

// Helper function to validate conversation exists
const validateConversation = async (conversationId) => {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    throw new Error("No conversation found");
  }
  return conversation;
};

// Helper function to emit error
const emitError = (socket, eventName, message) => {
  socket.emit(`${eventName}:error`, { error: message });
};

export const notifyConversationOnlineStatus = async (io, socket, online) => {
  try {
    const userId = socket.userId;
    const user = socket.user;

    const friendships = await Friendship.find({
      $or: [{ requester: userId }, { recipient: userId }],
    });

    for (const friendship of friendships) {
      const friendId = getFriendFromFriendship(friendship, userId);
      const room = getChatRoom(userId.toString(), friendId.toString());

      socket.join(room);

      io.to(friendId.toString()).emit("conversation:online-status", {
        friendId: userId,
        username: user.username,
        online,
      });
    }
  } catch (error) {
    console.error("Error in notifyConversationOnlineStatus:", error);
  }
};

export const conversationRequest = async (io, socket, data) => {
  try {
    const userId = socket.userId;
    const user = socket.user;
    const { connectCode } = data;

    // Input validation
    if (!connectCode || typeof connectCode !== "string") {
      return emitError(socket, "conversation:request", "Invalid connect code");
    }

    const friend = await User.findOne({ connectCode });
    if (!friend) {
      return emitError(socket, "conversation:request", "User not found");
    }

    if (friend._id.toString() === userId.toString()) {
      return emitError(
        socket,
        "conversation:request",
        "Cannot add yourself as a friend"
      );
    }

    const existingFriendship = await findFriendship(userId, friend._id);
    if (existingFriendship) {
      return emitError(
        socket,
        "conversation:request",
        "Friendship already exists"
      );
    }

    // Create friendship and conversation
    const friendship = await Friendship.create({
      requester: userId,
      recipient: friend._id,
    });

    const conversation = await Conversation.create({
      participants: [userId, friend._id.toString()],
    });

    socket.join(getChatRoom(userId, friend._id.toString()));

    // Helper function to build conversation data
    const buildConversationData = async (conversation, friendUser) => {
      return {
        conversationId: conversation._id.toString(),
        lastMessage: null,
        unreadCounts: {
          [userId.toString()]: 0,
          [friendUser._id.toString()]: 0,
        },
        friend: {
          id: friendUser.id,
          fullName: friendUser.fullName,
          username: friendUser.username,
          connectCode: friendUser.connectCode,
          online: await SessionService.isUserOnline(friendUser._id.toString()),
        },
      };
    };

    const conversationDataForUser = await buildConversationData(
      conversation,
      friend
    );
    const conversationDataForFriend = await buildConversationData(
      conversation,
      user
    );

    io.to(userId.toString()).emit(
      "conversation:accept",
      conversationDataForUser
    );
    io.to(friend._id.toString()).emit(
      "conversation:accept",
      conversationDataForFriend
    );
  } catch (error) {
    console.error("Error in conversationRequest:", error);
    emitError(socket, "conversation:request", "Failed to create conversation");
  }
};

export const conversationMarkAsRead = async (io, socket, data) => {
  try {
    const { conversationId, friendId } = data;
    const userId = socket.userId;

    // Input validation
    if (!conversationId || !friendId) {
      return emitError(
        socket,
        "conversation:mark-as-read",
        "Missing required fields"
      );
    }

    await validateFriendship(userId, friendId);
    const conversation = await validateConversation(conversationId);

    conversation.unreadCounts.set(userId.toString(), 0);
    await conversation.save();

    const room = getChatRoom(userId.toString(), friendId);
    io.to(room).emit("conversation:update-unread-counts", {
      conversationId: conversation._id.toString(),
      unreadCounts: {
        [userId.toString()]: 0,
        [friendId]: conversation.unreadCounts.get(friendId) || 0,
      },
    });
  } catch (error) {
    console.error("Error in conversationMarkAsRead:", error);
    emitError(
      socket,
      "conversation:mark-as-read",
      error.message || "Failed to mark as read"
    );
  }
};

export const conversationSendMessage = async (io, socket, data) => {
  try {
    const { conversationId, friendId, content } = data;
    const userId = socket.userId;
    const user = socket.user;
    let preview = null;

    // Input validation
    if (!conversationId || !friendId || !content) {
      return emitError(
        socket,
        "conversation:send-message",
        "Missing required fields"
      );
    }

    if (typeof content !== "string" || content.trim().length === 0) {
      return emitError(
        socket,
        "conversation:send-message",
        "Message content cannot be empty"
      );
    }

    await validateFriendship(userId, friendId);
    const conversation = await validateConversation(conversationId);

    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urls = content.match(urlRegex);

    if (urls && urls.length > 0) {
      try {
        preview = await getLinkPreview(urls[0], {
          timeout: 5000,
          followRedirects: "follow"
        });
      } catch (err) {
        console.error("Preview error:", err.message);
      }
    }

    console.log("Preview:=====>", preview);
    // Create and save message
    const message = await Message.create({
      conversation: conversation.id,
      sender: userId,
      content: content.trim(),
      linkPreview: preview ? {
        title: preview.title || '',
        description: preview.description || '',
        images: preview.images || [],
        url: preview.url || urls[0],
        siteName: preview.siteName || '',
        favicon: preview.favicons?.[0] || '',
      } : null,
    });

    // Update unread count
    const currentUnreadCount = conversation.unreadCounts.get(friendId) || 0;
    conversation.unreadCounts.set(friendId, currentUnreadCount + 1);
    await conversation.save();

    // Build message data
    const messageData = {
      _id: message.id,
      sender: {
        _id: userId.toString(),
        username: user.username,
      },
      content: message.content,
      linkPreview: message.linkPreview,
      createdAt: message.createdAt,
      read: message.read,
    };

    // Refresh conversation to get updated lastMessagePreview
    await conversation.populate("lastMessage");
    const updatedConversation = await Conversation.findById(conversationId);

    const room = getChatRoom(userId, friendId);

    io.to(room).emit("conversation:new-message", {
      conversationId: conversation.id,
      message: messageData,
    });

    io.to(room).emit("conversation:update-conversation", {
      conversationId: conversation.id,
      lastMessage: updatedConversation.lastMessagePreview,
      unreadCounts: {
        [userId.toString()]:
          updatedConversation.unreadCounts.get(userId.toString()) || 0,
        [friendId]: updatedConversation.unreadCounts.get(friendId) || 0,
      },
    });
  } catch (error) {
    console.error("Error in conversationSendMessage:", error);
    emitError(
      socket,
      "conversation:send-message",
      error.message || "Failed to send message"
    );
  }
};

export const conversationSendVoiceMessage = async (io, socket, data) => {
  console.log("🎤 Voice message received from:", socket.userId);
  try {
    const { conversationId, friendId, audioData } = data;
    const userId = socket.userId;
    const user = socket.user;

    console.log("🎤 Voice message received from:", userId);

    // Input validation
    if (!conversationId || !friendId || !audioData) {
      return emitError(
        socket,
        "conversation:send-voice-message",
        "Missing required fields"
      );
    }

    await validateFriendship(userId, friendId);
    const conversation = await validateConversation(conversationId);

    // Convert base64 to buffer
    let audioBuffer;
    try {
      console.log("🎤 Step 1: Converting base64 to buffer...");
      // Remove data URL prefix if present (e.g., "data:audio/webm;base64,")
      const base64Data = audioData.includes(',')
        ? audioData.split(',')[1]
        : audioData;
      audioBuffer = Buffer.from(base64Data, 'base64');
      console.log("🎤 Step 1: ✅ Buffer created, size:", audioBuffer.length, "bytes");
    } catch (error) {
      console.error("🎤 Step 1: ❌ Error converting base64 to buffer:", error);
      return emitError(
        socket,
        "conversation:send-voice-message",
        "Invalid audio data format"
      );
    }

    // Upload to Cloudinary
    let uploadResult;
    try {
      console.log("🎤 Step 2: Uploading to Cloudinary...");
      uploadResult = await uploadAudioToCloudinary(
        audioBuffer,
        `voice_${userId}_${Date.now()}.webm`
      );
      console.log("🎤 Step 2: ✅ Audio uploaded to Cloudinary:", uploadResult.url);
    } catch (error) {
      console.error("🎤 Step 2: ❌ Error uploading to Cloudinary:", error);
      return emitError(
        socket,
        "conversation:send-voice-message",
        "Failed to upload audio"
      );
    }

    // Create and save voice message
    console.log("🎤 Step 3: Saving to database...");
    const message = await Message.create({
      conversation: conversation.id,
      sender: userId,
      messageType: 'voice',
      audioUrl: uploadResult.url,
      audioDuration: uploadResult.duration,
      content: '', // Empty content for voice messages
    });
    console.log("🎤 Step 3: ✅ Message saved to database, ID:", message.id);

    // Update unread count
    const currentUnreadCount = conversation.unreadCounts.get(friendId) || 0;
    conversation.unreadCounts.set(friendId, currentUnreadCount + 1);
    await conversation.save();

    // Build message data
    const messageData = {
      _id: message.id,
      sender: {
        _id: userId.toString(),
        username: user.username,
      },
      messageType: 'voice',
      audioUrl: message.audioUrl,
      audioDuration: message.audioDuration,
      createdAt: message.createdAt,
      read: message.read,
    };

    // Refresh conversation to get updated lastMessagePreview
    await conversation.populate("lastMessage");
    const updatedConversation = await Conversation.findById(conversationId);

    const room = getChatRoom(userId, friendId);

    console.log("🎤 Step 4: Emitting to room:", room);
    io.to(room).emit("conversation:new-message", {
      conversationId: conversation.id,
      message: messageData,
    });

    io.to(room).emit("conversation:update-conversation", {
      conversationId: conversation.id,
      lastMessage: updatedConversation.lastMessagePreview,
      unreadCounts: {
        [userId.toString()]:
          updatedConversation.unreadCounts.get(userId.toString()) || 0,
        [friendId]: updatedConversation.unreadCounts.get(friendId) || 0,
      },
    });

    console.log("🎤 ✅ Voice message sent successfully!");
  } catch (error) {
    console.error("Error in conversationSendVoiceMessage:", error);
    emitError(
      socket,
      "conversation:send-voice-message",
      error.message || "Failed to send voice message"
    );
  }
};

export const conversationTyping = async (io, socket, data) => {
  try {
    const { friendId, isTyping } = data;
    const userId = socket.userId;

    // Input validation
    if (!friendId || typeof isTyping !== "boolean") {
      return;
    }

    if (userId.toString() === friendId) {
      return;
    }

    socket.to(friendId).emit("conversation:update-typing", {
      userId: userId.toString(),
      isTyping,
    });
  } catch (error) {
    console.error("Error in conversationTyping:", error);
  }
};

export const conversationCallRequest = async (io, socket, data) => {
  const { to, offer } = data;
  const userId = socket.userId?.toString();
  const user = socket.user;

  try {
    io.to(to).emit("incomming-call", {
      from: userId,
      offer,
      callerName: user?.username || user?.fullName || "Unknown",
    });

    console.log("Call request emitted successfully");
  } catch (error) {
    console.error("Error in call request:", error);
  }
};

export const conversationCallAccept = async (io, socket, data) => {
  const { to, answer } = data;
  try {
    io.to(to).emit("call-accepted", { answer });
  } catch (error) {
    console.error("Error in call answering:", error);
  }
};

export const conversationCallReject = async (io, socket, data) => {
  const { to } = data;
  const userId = socket.userId?.toString();

  console.log("📞 [BACKEND] Call reject received");
  console.log("📞 [BACKEND] From user ID:", userId);
  console.log("📞 [BACKEND] To user ID:", to);

  try {
    io.to(to).emit("call-rejected");
    console.log("📞 [BACKEND] Call rejected emitted successfully");
  } catch (error) {
    console.error("📞 [BACKEND] Error in call rejection:", error);
  }
};

export const conversationCallEnd = async (io, socket, data) => {
  const { to } = data;
  try {
    io.to(to).emit("call-ended");
    console.log("Call ended emitted successfully");
  } catch (error) {
    console.error("Error in call ending:", error);
  }
};
