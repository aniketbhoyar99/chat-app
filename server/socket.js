import SessionService from "./services/SessionService.js";
import { leaveAllRooms } from "./socket/helpers.js";
import {
  conversationCallAccept,
  conversationCallEnd,
  conversationCallReject,
  conversationCallRequest,
  conversationMarkAsRead,
  conversationRequest,
  conversationSendMessage,
  conversationSendVoiceMessage,
  conversationTyping,
  notifyConversationOnlineStatus,
} from "./socket/socketConversation.js";

export const initializeSocket = async (io) => {
  io.on("connection", async (socket) => {
    try {
      const user = socket.user;
      console.log("User connected:", user.id);
      socket.join(user._id.toString());

      await SessionService.addUserSession(user.id, socket.id);
      await notifyConversationOnlineStatus(io, socket, true);

      // Register socket event handlers
      socket.on("conversation:request", (data) =>
        conversationRequest(io, socket, data)
      );
      socket.on("conversation:mark-as-read", (data) =>
        conversationMarkAsRead(io, socket, data)
      );
      socket.on("conversation:send-message", (data) =>
        conversationSendMessage(io, socket, data)
      );
      socket.on("conversation:send-voice-message", (data) => {
        conversationSendVoiceMessage(io, socket, data);
      });
      socket.on("conversation:typing", (data) =>
        conversationTyping(io, socket, data)
      );
      socket.on("call-user", (data) => {
        conversationCallRequest(io, socket, data);
      });
      socket.on("answer-call", (data) => {
        conversationCallAccept(io, socket, data);
      });
      socket.on("reject-call", (data) => {
        conversationCallReject(io, socket, data);
      });
      socket.on("end-call", (data) => {
        conversationCallEnd(io, socket, data);
      });
      socket.on("ice-candidate", (data) => {
        const { to, candidate } = data;
        const userId = socket.userId?.toString();

        console.log("[BACKEND] ICE candidate received from:", userId, "to:", to);

        // Forward ICE candidate to the target user
        io.to(to).emit("ice-candidate", {
          candidate,
        });
      });

      socket.on("disconnect", async () => {
        await SessionService.removeUserSession(user.id, socket.id);

        const isOnline = await SessionService.isUserOnline(user.id);
        if (!isOnline) {
          await notifyConversationOnlineStatus(io, socket, false);
          leaveAllRooms(socket);
        }
      });
    } catch (error) {
      console.error("Socket connection error:", error);
      socket.emit("internal_error", { error: "Internal server error" });
    }
  });
};
