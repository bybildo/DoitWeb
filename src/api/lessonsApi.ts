import { apiClient } from './client';
import type { AddLessonRequest, LessonsShortListResponse } from './dtos';

export const getMyLessonsShortList = async (limit: number | null) : Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.get<LessonsShortListResponse[]>(`/lessons/myLessonsShortList`, {params: {limit}});
    return response.data;
};

export const createLesson = async (data: AddLessonRequest) => {
    const response = await apiClient.post('/lessons', data);
    return response.data;
};