import type { UpdateLessonImageRequest, UploadCardsAudioUpdate } from '@app-types/types';
import { apiClient } from './client';
import type { AddLessonDraftRequest, AddLessonRequest, CardResponse, CopyLessonRequest, FsrsSessionResponse, GetFsrsCardsRequest, GetUserShortListRequest, LessonDraftResponse, LessonResponse, LessonsShortListResponse, PrivacySettingsResponse, UpdateCardStatisticsRequest, UpdateFavoriteRequest, UpdateLearningMemorizationRequest, UpdateLessonPasswordRequest, UpdateLessonRequest, UpdateUserAccessRequest } from './dtos';

export const getMyLessonsShortListAsync = async (limit: number | null): Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.get<LessonsShortListResponse[]>(`/lessons/list/myShortList`, { params: { limit } });
    return response.data;
};

export const getUserLessonShortListAsync = async (request: GetUserShortListRequest): Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.post<LessonsShortListResponse[]>(`/lessons/list/userShortList`, request);
    return response.data;
}

export const getMyLessonsDraftShortListAsync = async (limit: number | null): Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.get<LessonsShortListResponse[]>(`/lessons/list/myDraftList`, { params: { limit } });
    return response.data;
};

export const getFavoriteLessonsShortListAsync = async (limit: number | null): Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.get<LessonsShortListResponse[]>(`/lessons/list/favoriteShortList`, { params: { limit } });
    return response.data;
};

export const getLatestLessonsShortListAsync = async (limit: number | null): Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.get<LessonsShortListResponse[]>(`/lessons/list/latestShortList`, { params: { limit } });
    return response.data;
};

export const getAllPopularShortListAsync = async (limit: number | null): Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.get<LessonsShortListResponse[]>(`/lessons/list/allPopularShortList`, { params: { limit } });
    return response.data;
}

export const getWeekPopularShortListAsync = async (limit: number | null): Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.get<LessonsShortListResponse[]>(`/lessons/list/weekPopularShortList`, { params: { limit } });
    return response.data;
}

export const createLessonAsync = async (data: AddLessonRequest): Promise<string> => {
    const response = await apiClient.post('/lessons', data);
    return response.data;
};

export const copyLessonAsync = async (data: CopyLessonRequest): Promise<string> => {
    const response = await apiClient.post('/lessons/copy/', data);
    return response.data;
};

export const updateLessonAsync = async (data: UpdateLessonRequest): Promise<string> => {
    const response = await apiClient.put('/lessons', data);
    return response.data;
};

export const deleteLessonAsync = async (id: string): Promise<string> => {
    const response = await apiClient.delete('/lessons/' + id);
    return response.data;
};

export const updateLessonImageAsync = async (data: UpdateLessonImageRequest) => {
    const formData = new FormData();

    formData.append('lessonId', data.lessonId.toString());
    formData.append('imageFile', data.imageFile);

    const response = await fetch('/api/lessons/imageUpdate', {
        method: 'POST',
        body: formData,
    });

    return response.body;
};

export const updateCardsAudioAsync = async (data: UploadCardsAudioUpdate) => {
    const formData = new FormData();

    formData.append('lessonId', data.lessonId);

    data.indexes.forEach((index) => {
        formData.append('indexes', index.toString());
    });

    data.sides.forEach((side) => {
        formData.append('sides', side.toString());
    });

    data.files.forEach((file) => {
        formData.append('files', file);
    });

    const response = await fetch('/api/lessons/cardsAudioUpdate', {
        method: 'POST',
        body: formData,
    });

    return response.body;
};

export const getLessonAsync = async (id: string): Promise<LessonResponse> => {
    const response = await apiClient.get(`/lessons/${id}`);
    return response.data;
};

export const getCardsListAsync = async (id: string): Promise<CardResponse[]> => {
    const response = (await apiClient.get(`/lessons/${id}/cards`));
    return response.data;
}

export const getFsrsCardsListAsync = async (request: GetFsrsCardsRequest): Promise<FsrsSessionResponse> => {
    const response = (await apiClient.get(`/lessons/cardsFSRS`, { params: request }));
    return response.data;
}

export const updateCardStatisticsAsync = async (data: UpdateCardStatisticsRequest): Promise<boolean> => {
    const response = await apiClient.patch(`/statistics`, data);
    return response.data;
};;

export const updateFsrsCardStatisticsAsync = async (data: UpdateCardStatisticsRequest): Promise<boolean> => {
    const response = await apiClient.patch(`/statistics/fsrs`, data);
    return response.data;
};;


export const createLessonDraftAsync = async (data: AddLessonDraftRequest) => {
    const response = await apiClient.post('/lessons/drafts', data);
    return response.data;
};

export const getLessonDraftAsync = async (id: string): Promise<LessonDraftResponse> => {
    const response = await apiClient.get(`/lessons/drafts/${id}`);
    return response.data;
};

export const deleteLessonDraftAsync = async (id: string) => {
    const response = await apiClient.delete(`/lessons/drafts/${id}`);
    return response.data;
};

export const updateLearningMemorizationType = async (data: UpdateLearningMemorizationRequest) => {
    await apiClient.post(`/lessons/settings/updateMemorization`, data);
}

export const updateFavorite = async (data: UpdateFavoriteRequest) => {
    await apiClient.post(`/lessons/settings/updateFavorite`, data);
}

export const getPrivacySettings = async (lessonId: string): Promise<PrivacySettingsResponse> => {
    const response = await apiClient.get(`/lessons/${lessonId}/privacySettings`);
    return response.data;
}

export const updateUserAccess = async (lessonId: string, request: UpdateUserAccessRequest) => {
    await apiClient.put(`/lessons/${lessonId}/updateUserAccess`, request);
}

export const updateLessonPassword = async (lessonId: string, request: UpdateLessonPasswordRequest) => {
    await apiClient.put(`/lessons/${lessonId}/updatePasswordAccess`, request);
}