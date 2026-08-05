import { apiClient } from "./client";
import type { TranslatePhraseRequest, TranslatePhrasesListRequest } from "./dtos";

export async function translatePhrase(data: TranslatePhraseRequest): Promise<string> {
    const response = await apiClient.post<string>(`translate/phrase`, data);
    return response.data;
}

export async function translatePhrases(data: TranslatePhrasesListRequest): Promise<string[]> {
    const response = await apiClient.post<string[]>(`translate/phrases`, data);
    return response.data;
}