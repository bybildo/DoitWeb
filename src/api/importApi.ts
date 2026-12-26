import type { AiLessonGeneratorWithFileRequest } from "@app-types/types";
import { apiClient } from "./client";
import type { AiGeneratedLessonResponse, AiLessonGeneratorRequest, CardResponse, QuizletExportRequest } from "./dtos";

export async function exportFromQuizlet(data: QuizletExportRequest): Promise<CardResponse[]> {
    const response = await apiClient.post<CardResponse[]>(`quizletExport`, data);
    return response.data;
}

export async function generateLesson(data: AiLessonGeneratorRequest): Promise<AiGeneratedLessonResponse> {
    const response = await apiClient.post<AiGeneratedLessonResponse>(`generateLesson`, data);
    return response.data;
}

export async function generateLessonWithFile(data: AiLessonGeneratorWithFileRequest): Promise<AiGeneratedLessonResponse> {
    const formData = new FormData();

    formData.append('Topic', data.topic);
    formData.append('CardsCount', data.cardsCount.toString());
    formData.append('File', data.file); 
    
    if (data.userPrompt) formData.append('UserPrompt', data.userPrompt);
    if (data.fromLanguage) formData.append('FromLanguage', data.fromLanguage);
    if (data.toLanguage) formData.append('ToLanguage', data.toLanguage);

    const response = await fetch('https://localhost:5000/api/generateLesson/file', {
        method: 'POST',
        body: formData,
    });

    return await response.json();
}
