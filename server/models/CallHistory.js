import mongoose from "mongoose";

const CallHistorySchema = new mongoose.Schema(
  {
    caller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    callType: {
      type: String,
      enum: ["audio", "video"],
      default: "audio",
    },

    audioPath: {
      type: String,
      default: "",
    },

    transcript: {
      type: String,
      default: "",
    },

    summary: {
      type: String,
      default: "",
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    endedAt: {
      type: Date,
    },

    duration: {
      type: Number, // seconds
      default: 0,
    },

    status: {
      type: String,
      enum: ["missed", "accepted", "rejected", "ended"],
      default: "accepted",
    },

    disconnectReason: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.model("CallHistory", CallHistorySchema);
