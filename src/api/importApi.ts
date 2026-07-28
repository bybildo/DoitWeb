import { apiClient } from "./client";
import type { AiLessonGeneratorRequest, CardResponse, QuizletExportRequest } from "./dtos";

export async function exportFromQuizlet(data: QuizletExportRequest): Promise<CardResponse[]> {
    const response = await apiClient.post<CardResponse[]>(`quizletExport`, data);
    return response.data;
}

export async function generateLesson(data: AiLessonGeneratorRequest): Promise<CardResponse[]>{
     const response = await apiClient.post<CardResponse[]>(`generateLesson`, data);
    return response.data;
}