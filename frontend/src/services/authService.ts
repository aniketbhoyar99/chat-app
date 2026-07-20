import apiClient from "../utils/apiClient";

export const authService = {
    login: async (data: { email: string, password: string }) => {
        const response = await apiClient.post("/auth/login", data);
        return response.data;
    },

    register: async (data: { fullName: string, username: string, email: string, password: string }) => {
        const response = await apiClient.post("/auth/register", data);
        return response.data;
    },

    me: async () => {
        const response = await apiClient.get("/auth/me");
        return response.data;
    },

    updateProfile: async (data: FormData) => {
        const response = await apiClient.put("/auth/profile", data, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    logout: async () => {
        await apiClient.post("/auth/logout");
    }
}