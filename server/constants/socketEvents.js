export const SOCKET_EVENTS = {
  // Client to Server
  CONVERSATION_REQUEST: "conversation:request",
  CONVERSATION_MARK_AS_READ: "conversation:mark-as-read",
  CONVERSATION_SEND_MESSAGE: "conversation:send-message",
  CONVERSATION_SEND_VOICE_MESSAGE: "conversation:send-voice-message",
  CONVERSATION_TYPING: "conversation:typing",

  // Server to Client
  CONVERSATION_ACCEPT: "conversation:accept",
  CONVERSATION_NEW_MESSAGE: "conversation:new-message",
  CONVERSATION_UPDATE_CONVERSATION: "conversation:update-conversation",
  CONVERSATION_UPDATE_UNREAD_COUNTS: "conversation:update-unread-counts",
  CONVERSATION_ONLINE_STATUS: "conversation:online-status",
  CONVERSATION_UPDATE_TYPING: "conversation:update-typing",

  // Error Events
  CONVERSATION_REQUEST_ERROR: "conversation:request:error",
  CONVERSATION_MARK_AS_READ_ERROR: "conversation:mark-as-read:error",
  CONVERSATION_SEND_MESSAGE_ERROR: "conversation:send-message:error",
  CONVERSATION_SEND_VOICE_MESSAGE_ERROR: "conversation:send-voice-message:error",
  INTERNAL_ERROR: "internal_error",
};
