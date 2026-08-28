import { apiClient } from './client';
import type { GoogleTokenRequest, ShortUserInfoResponse } from './dtos';

// @api/authApi.ts

export const authorizeMeAsync = async (): Promise<ShortUserInfoResponse> => {
    try {
        const response = await apiClient.get<ShortUserInfoResponse>(`/auth/me`);
        return response.data;
    } catch (error: any) {
        if (error.response) {
            throw error;
        }
        
        throw new Error("SERVER_OFFLINE");
    }
}

export const loginAsync = async (loginUserRequest: GoogleTokenRequest) => {
        const response = await apiClient.post('/auth/login', loginUserRequest);
        return response.status;
}

export const updateEmailAsync = async (updateEmailRequest: GoogleTokenRequest) => {
    const response = await apiClient.put('/auth/email', updateEmailRequest);
    return response.status;
}