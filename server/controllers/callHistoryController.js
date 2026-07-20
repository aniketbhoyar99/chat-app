import CallHistoryService from "../services/CallHistoryService.js";

export const saveCallHistory = async (req, res) => {
  try {
    const { caller, receiver, duration, startedAt, status } = req.body;
    const userId = req.user._id;

    if (!caller || !receiver) {
      return res.status(400).json({ message: "Caller and receiver are required" });
    }

    // Ensure the authenticated user is either the caller or receiver
    if (caller !== userId.toString() && receiver !== userId.toString()) {
      return res.status(403).json({ message: "You can only create call history for yourself" });
    }

    const callHistory = await CallHistoryService.createCallHistory({
      caller,
      receiver,
      duration,
      startedAt,
      status,
    });

    res.status(201).json({
      success: true,
      callHistoryId: callHistory.callHistoryId,
      message: "Call history saved successfully",
    });
  } catch (error) {
    console.error("Error saving call history:", error);
    if (error.message === "Caller and receiver are required") {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateCallHistory = async (req, res) => {
  try {
    const { callHistoryId } = req.params;
    const { duration, status } = req.body;
    const userId = req.user._id;

    // Verify user has access to this call history
    const hasAccess = await CallHistoryService.verifyUserAccess(callHistoryId, userId);
    if (!hasAccess) {
      return res.status(403).json({ message: "You can only update your own call history" });
    }

    const callHistory = await CallHistoryService.updateCallHistory(callHistoryId, {
      duration,
      status,
    });

    res.json({
      success: true,
      message: "Call history updated successfully",
      callHistory,
    });
  } catch (error) {
    console.error("Error updating call history:", error);
    if (error.message === "Call history not found") {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getCallHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    const callHistory = await CallHistoryService.getCallHistoryByUserId(userId);

    res.json({
      success: true,
      data: callHistory,
    });
  } catch (error) {
    console.error("Error fetching call history:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

