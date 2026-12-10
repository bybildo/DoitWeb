import type { UpdateCollectionImageRequest } from '@app-types/types';
import { apiClient } from './client';
import type { AddCollectionRequest, CardResponse, CollectionResponse, FsrsSessionResponse, GetFsrsCardsRequest, PaginationRequest, PrivacySettingsResponse, SearchRequest, SetPrivacyCollectionRequest, ShortCollectionResponse, UpdateCollectionInformationRequest, UpdateCollectionItemRequest } from './dtos';

export const addCollectionAsync = async (data: AddCollectionRequest): Promise<string> => {
    const response = await apiClient.post<string>('/collections', data);
    return response.data;
};

export const copyCollectionAsync = async (collectionId: string): Promise<string> => {
    const response = await apiClient.post<string>(`/collections/copy/${collectionId}`);
    return response.data;
};

export const moveToRootAsync = async (collectionId: string): Promise<string> => {
    const response = await apiClient.post<string>(`/collections/toRoot/${collectionId}`);
    return response.data;
};

export const removeCollectionAsync = async (collectionId: string): Promise<void> => {
    await apiClient.delete(`/collections/${collectionId}`);
};

export const addToCollectionAsync = async (data: UpdateCollectionItemRequest): Promise<string> => {
    const response = await apiClient.post<string>('/collections/items', data);
    return response.data;
};

export const removeFromCollectionAsync = async (data: UpdateCollectionItemRequest): Promise<void> => {
    await apiClient.delete('/collections/items', { data });
};

export const getCollectionAsync = async (collectionId: string): Promise<CollectionResponse> => {
    const response = await apiClient.get<CollectionResponse>(`/collections/${collectionId}`);
    return response.data;
};

export const getCollectionAccessAsync = async (collectionId: string): Promise<PrivacySettingsResponse> => {
    const response = await apiClient.get<PrivacySettingsResponse>(`/collections/${collectionId}/access`);
    return response.data;
};

export const setCollectionAccessAsync = async (data: SetPrivacyCollectionRequest): Promise<void> => {
    await apiClient.put('/collections/access', data);
};

export const getMyCollectionsAsync = async (params: PaginationRequest): Promise<ShortCollectionResponse[]> => {
    const response = await apiClient.get<ShortCollectionResponse[]>('/collections/my', { params });
    return response.data;
};

export const getLastOpenCollectionsAsync = async (params: PaginationRequest): Promise<ShortCollectionResponse[]> => {
    const response = await apiClient.get<ShortCollectionResponse[]>('/collections/lastOpened', { params });
    return response.data;
};

export const getUserCollectionsAsync = async (fromUserId: string, params: SearchRequest): Promise<ShortCollectionResponse[]> => {
    const response = await apiClient.get<ShortCollectionResponse[]>(`/collections/user/${fromUserId}`, { params });
    return response.data;
};

export const updateCollectionInformationAsync = async (params: UpdateCollectionInformationRequest) : Promise<void> => {
    const response = await apiClient.patch('/collections', params);
    return response.data;
};

export const subscribeCollectionAsync = async ({parentCollectionId, collectionId}: 
    {collectionId: string; parentCollectionId: string}): Promise<void> => {
    const response = await apiClient.patch(`/collections/${parentCollectionId}/subscribe/${collectionId}`);

    return response.data;
};

export const unsubscribeCollectionAsync = async ({parentCollectionId, collectionId}: 
    {collectionId: string; parentCollectionId: string}): Promise<void> => {
    const response = await apiClient.patch(`/collections/${parentCollectionId}/unsubscribe/${collectionId}`);

    return response.data;
};

export const updateCollectionImageAsync = async (data: UpdateCollectionImageRequest) => {
    const formData = new FormData();

    formData.append('collectionId', data.collectionId!.toString());
    formData.append('imageFile', data.imageFile);

    const response = await fetch('/api/collections/imageUpdate ', {
        method: 'POST',
        body: formData,
    });

    return response.body;
};

export const getCardsListAsync = async (id: string): Promise<CardResponse[]> => {
    const response = (await apiClient.get(`/collections/${id}/cards`));
    return response.data;
}

export const getFsrsCardsListAsync = async (request: GetFsrsCardsRequest): Promise<FsrsSessionResponse> => {
     const response = (await apiClient.get(`/collections/cardsFSRS`, { params: request }));
    return response.data;
}