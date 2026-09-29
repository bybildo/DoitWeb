import type { UploadUserImageRequest } from '@app-types/types';
import { apiClient } from './client';
import type { MyUserInfoResponse, ProfileUserInfoResponse, UpdateNameRequest, UpdateUsernameRequest } from './dtos';

export const getMyUserInfoAsync = async (): Promise<MyUserInfoResponse> => {
    const response = await apiClient.get('/user/myInfo');
    return response.data;
}

export const getUserInfoAsync = async (userId: string): Promise<ProfileUserInfoResponse> => {
    const response = await apiClient.get('/user/Info/' + userId);
    return response.data;
}

export const updateNameAsync = async (request: UpdateNameRequest) => {
    const response = await apiClient.put('/user/name', request);
    return response.status;
}

export const updateUsernameAsync = async (request: UpdateUsernameRequest) => {
    const response = await apiClient.put('/user/username', request);
    return response.status;
}

export const updateUserImageAsync = async (data: UploadUserImageRequest) => {
    const formData = new FormData();

    formData.append('image', data.image);

    const response = await fetch('/api/user/image ', {
        method: 'PUT',
        body: formData,
    });

    return response.body;
};

export const isUsernameExist = async (username: string): Promise<boolean> => {
    const response = await apiClient.get(`/user/isUsernameValid/${username}`);
    return response.data;
}

export const nameListAsync = async (name: string): Promise<string[]> => {
    const response = await apiClient.get(`/user/nameList/${name}`);
    return response.data;
}