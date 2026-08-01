import { apiClient } from './client';
import type { AddLessonDraftRequest, AddLessonRequest, CardResponse, LessonDraftResponse, LessonResponse, LessonsShortListResponse, UpdateCardStatisticsRequest, UpdateLearningMemorizationRequest } from './dtos';

export const getMyLessonsShortListAsync = async (limit: number | null): Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.get<LessonsShortListResponse[]>(`/lessons/myLessonsShortList`, { params: { limit } });
    return response.data;
};

export const createLessonAsync = async (data: AddLessonRequest) => {
    const response = await apiClient.post('/lessons', data);
    return response.data;
};

export const getLessonAsync = async (id: string): Promise<LessonResponse> => {
    const response = await apiClient.get(`/lessons/${id}`);
    return response.data;
};

export const getCardsListAsync = async (id: string): Promise<CardResponse[]> => {
    const response = (await apiClient.get(`/lessons/${id}/cards`));
    return response.data;
}

export const updateCardStatisticsAsync = async (data: UpdateCardStatisticsRequest): Promise<boolean> => {
    const response = await apiClient.patch(`/statistics`, data);
    return response.data;
};

export const updateLearningMemorizationType = async (data: UpdateLearningMemorizationRequest) => {
    await apiClient.post(`/lessons/settings/updateMemorization`, data);
};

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