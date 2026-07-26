import { apiClient } from "./client";
import type { CardResponse, QuizletExportRequest } from "./dtos";

export async function exportFromQuizlet(data: QuizletExportRequest): Promise<CardResponse[]> {
    const response = await apiClient.post<CardResponse[]>(`quizletExport`, data);
    return response.data;
}