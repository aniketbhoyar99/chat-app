import CallHistory from "../models/CallHistory.js";

class CallHistoryService {
  async createCallHistory(data) {
    const { caller, receiver, duration, startedAt, status } = data;

    // Validate required fields
    if (!caller || !receiver) {
      throw new Error("Caller and receiver are required");
    }

    // Create new call history entry
    const callHistory = new CallHistory({
      caller,
      receiver,
      duration: duration || 0,
      startedAt: startedAt ? new Date(startedAt) : new Date(),
      status: status || "accepted",
      callType: "video",
    });

    await callHistory.save();

    return {
      id: callHistory._id.toString(),
      callHistoryId: callHistory._id.toString(),
      caller: callHistory.caller,
      receiver: callHistory.receiver,
      duration: callHistory.duration,
      startedAt: callHistory.startedAt,
      status: callHistory.status,
      callType: callHistory.callType,
    };
  }

  async updateCallHistory(callHistoryId, updates) {
    const { duration, status } = updates;

    // Find the call history
    const callHistory = await CallHistory.findById(callHistoryId);

    if (!callHistory) {
      throw new Error("Call history not found");
    }

    // Update fields
    if (duration !== undefined) {
      callHistory.duration = duration;
    }
    if (status) {
      callHistory.status = status;
    }
    if (status === "ended" && !callHistory.endedAt) {
      callHistory.endedAt = new Date();
    }

    await callHistory.save();

    return {
      id: callHistory._id.toString(),
      duration: callHistory.duration,
      status: callHistory.status,
      endedAt: callHistory.endedAt,
    };
  }

  async getCallHistoryByUserId(userId) {
    // Get all call history where user is either caller or receiver
    const callHistory = await CallHistory.find({
      $or: [{ caller: userId }, { receiver: userId }],
    })
      .populate("caller", "id fullName username")
      .populate("receiver", "id fullName username")
      .sort({ startedAt: -1 }) // Most recent first
      .lean();

    // Format the response
    return callHistory.map((call) => ({
      id: call._id.toString(),
      caller: {
        id: call.caller._id.toString(),
        fullName: call.caller.fullName,
        username: call.caller.username,
      },
      receiver: {
        id: call.receiver._id.toString(),
        fullName: call.receiver.fullName,
        username: call.receiver.username,
      },
      callType: call.callType,
      duration: call.duration,
      status: call.status,
      startedAt: call.startedAt,
      endedAt: call.endedAt,
      audioPath: call.audioPath,
      transcript: call.transcript,
      summary: call.summary,
      disconnectReason: call.disconnectReason,
      createdAt: call.createdAt,
      updatedAt: call.updatedAt,
    }));
  }

  async getCallHistoryById(callHistoryId) {
    const callHistory = await CallHistory.findById(callHistoryId)
      .populate("caller", "id fullName username")
      .populate("receiver", "id fullName username")
      .lean();

    if (!callHistory) {
      return null;
    }

    return {
      id: callHistory._id.toString(),
      caller: {
        id: callHistory.caller._id.toString(),
        fullName: callHistory.caller.fullName,
        username: callHistory.caller.username,
      },
      receiver: {
        id: callHistory.receiver._id.toString(),
        fullName: callHistory.receiver.fullName,
        username: callHistory.receiver.username,
      },
      callType: callHistory.callType,
      duration: callHistory.duration,
      status: callHistory.status,
      startedAt: callHistory.startedAt,
      endedAt: callHistory.endedAt,
      audioPath: callHistory.audioPath,
      transcript: callHistory.transcript,
      summary: callHistory.summary,
      disconnectReason: callHistory.disconnectReason,
      createdAt: callHistory.createdAt,
      updatedAt: callHistory.updatedAt,
    };
  }

  async verifyUserAccess(callHistoryId, userId) {
    const callHistory = await CallHistory.findById(callHistoryId);

    if (!callHistory) {
      return false;
    }

    return (
      callHistory.caller.toString() === userId.toString() ||
      callHistory.receiver.toString() === userId.toString()
    );
  }
}

export default new CallHistoryService();

