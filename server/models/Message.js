import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    messageType: {
      type: String,
      enum: ['text', 'voice'],
      default: 'text',
      required: true,
    },
    content: {
      type: String,
      trim: true,
      required: function () {
        return this.messageType === 'text';
      },
    },
    audioUrl: {
      type: String,
      required: function () {
        return this.messageType === 'voice';
      },
    },
    audioDuration: {
      type: Number, // Duration in seconds
    },
    linkPreview: {
      type: {
        title: String,
        description: String,
        images: [String],
        url: String,
        siteName: String,
        favicon: String,
      },
      default: null,
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

messageSchema.index({ conversation: 1, createdAt: -1 });
messageSchema.index({ sender: 1, createdAt: -1 });

messageSchema.post("save", async function (doc) {
  try {
    const Conversation = mongoose.model("Conversation");

    const preview = {
      content: doc.messageType === 'voice' ? '🎤 Voice message' : doc.content,
      timestamp: doc.createdAt,
    };

    await Conversation.findByIdAndUpdate(doc.conversation, {
      lastMessage: doc._id,
      lastMessagePreview: preview,
    });
  } catch (error) {
    console.error("Error updating conversation after message save:", error);
  }
});

export default mongoose.model("Message", messageSchema);
