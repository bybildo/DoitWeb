import { apiClient } from './client';
import type { AddLessonRequest, LessonsShortListResponse } from './dtos';

export const getLessonsShortList = async (userId: string) : Promise<LessonsShortListResponse[]> => {
    const response = await apiClient.get<LessonsShortListResponse[]>(`/lesson/`);
    return response.data;
};

export const createLesson = async (data: AddLessonRequest) => {
    const response = await apiClient.post('/lessons', data);
    return response.data;
};