import apiClient from "../utils/apiClient";

export type Message = {
    _id: string;
    conversation: string;
    sender: {
        _id: string;
        username: string;
    };
    messageType?: 'text' | 'voice';
    content?: string;
    audioUrl?: string;
    audioDuration?: number;
    linkPreview?: {
        title?: string;
        description?: string;
        images?: string[];
        url?: string;
        siteName?: string;
        favicon?: string;
    } | null;
    read: boolean;
    createdAt: string;
}

interface MessagesResponse {
    messages: Message[],
    nextCursor: string | undefined,
    hasNext: boolean
}

export const messageService = {
    fetchMessages: async (conversationId: string, cursor?: string): Promise<MessagesResponse> => {
        const result = await apiClient.get(`/messages/${conversationId}/messages`, {
            params: {
                cursor,
            }
        })
        return result.data;
    }
}

export const clearChat = async (conversationId: string): Promise<{ message: string }> => {
    try {
        const result = await apiClient.post(`/messages/${conversationId}/clear-chat`);
        return result.data;
    } catch (error) {
        throw error;
    }
}
