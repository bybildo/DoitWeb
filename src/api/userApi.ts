import type { UploadUserImageRequest } from '@app-types/types';
import { apiClient } from './client';
import type { CalendarFlameStatusResponse, FlameProfileResponse, FlameToolbarResponse, MyUserInfoResponse, ProfileUserInfoResponse, StatisticsActivityResponse, StatisticsOverviewResponse, StatisticsPeriodType, UpdateNameRequest, UpdateUsernameRequest, UpdateUserSettingsRequest, UserSettingsResponse } from './dtos';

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

export const getUserSettings = async (): Promise<UserSettingsResponse> => {
    const response = await apiClient.get(`/user/settings`);
    return response.data;
}

export const updateUserSettings = async (data: UpdateUserSettingsRequest) => {
    const response = await apiClient.patch(`/user/settings`, data);
    return response.data;
}

export const getStreakToolbarInfo = async () : Promise<FlameToolbarResponse> => {
    const response = await apiClient.get(`/user/streak/toolbar`);
    return response.data;
}

export const getStreakProfileInfo = async (publicUserId?: string): Promise<FlameProfileResponse> => {
  const url = publicUserId ? `/user/streak/${publicUserId}` : `/user/streak`;
  const response = await apiClient.get(url);
  return response.data;
};

export const getStreakCalendarInfo = async (date: string /*формат 2026-12-01*/): Promise<CalendarFlameStatusResponse[]> => {
  const response = await apiClient.get(`/user/streak/calendar`, {params: { date },});
  return response.data;
};

export const getOverviewStatistics = async () : Promise<StatisticsOverviewResponse> => {
    const response = await apiClient.get(`/statistics/overview`);
    return response.data;
}

export const getActivityStatistics = async (period: StatisticsPeriodType): Promise<StatisticsActivityResponse> => {
  const response = await apiClient.get(`/statistics/activity`, {params: { period } });
  return response.data;
};