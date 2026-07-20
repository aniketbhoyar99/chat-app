import apiClient from "../utils/apiClient";

export const callHistoryService = {
  saveCallHistory: async (data: {
    caller: string;
    receiver: string;
    duration: number;
    startedAt: string;
    status?: "missed" | "accepted" | "rejected" | "ended";
  }) => {
    const response = await apiClient.post("/call-history", data);
    return response.data;
  },

  updateCallHistory: async (
    callHistoryId: string,
    duration: number,
    status?: "missed" | "accepted" | "rejected" | "ended"
  ) => {
    const response = await apiClient.patch(`/call-history/${callHistoryId}`, {
      duration,
      status,
    });
    return response.data;
  },

  uploadCallAudio: async (callHistoryId: string, audioBlob: Blob) => {
    const formData = new FormData();
    formData.append("audio", audioBlob, "call-recording.webm");
    formData.append("callHistoryId", callHistoryId);

    const response = await apiClient.post("/call-history/upload-audio", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  getCallHistory: async () => {
    const response = await apiClient.get("/call-history");
    return response.data;
  },
};

