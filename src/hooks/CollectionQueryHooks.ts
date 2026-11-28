import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {PaginationRequest, SearchRequest, SetPrivacyCollectionRequest, UpdateCollectionItemRequest} from "@api/dtos";
import { addCollectionAsync, addToCollectionAsync, copyCollectionAsync, getCollectionAccessAsync, getCollectionAsync, getCollectionsBySearchAsync, getLastOpenCollectionsAsync, getMyCollectionsAsync, getMyCollectionsBySearchAsync, getOpenCollectionsBySearchAsync, getUserCollectionsAsync, removeCollectionAsync, removeFromCollectionAsync, setCollectionAccessAsync, updateCollectionImageAsync, updateCollectionInformationAsync } from "@api/collectionsApi";
import { t } from "i18next";

// #region Queries / Loaders

export function useCollectionLoader(collectionId: string, enabled: boolean = true) {
    return useQuery({
        queryKey: ['collections', collectionId],
        queryFn: () => getCollectionAsync(collectionId),

        enabled: !!collectionId && enabled,
        retry: false,
        staleTime: Infinity,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useCollectionAccessLoader(collectionId?: string, enabled: boolean = true) {
    return useQuery({
        queryKey: ['collections', collectionId, 'access'],
        queryFn: () => getCollectionAccessAsync(collectionId!),

        enabled: !!collectionId && enabled,
        retry: false,
        staleTime: 0,
        gcTime: 0,
    });
}

export function useMyCollectionsLoader(paginationRequest: PaginationRequest) {
    return useQuery({
        queryKey: ['collections', 'list', 'my', paginationRequest.skip, paginationRequest.take],
        queryFn: () => getMyCollectionsAsync(paginationRequest),

        retry: false,
        staleTime: 0,
        gcTime: 1000 * 60 * 10,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useLastOpenCollectionsLoader(paginationRequest: PaginationRequest) {
    return useQuery({
        queryKey: ['collections', 'list', 'lastOpened', paginationRequest.skip, paginationRequest.take],
        queryFn: () => getLastOpenCollectionsAsync(paginationRequest),

        retry: false,
        staleTime: 0,
        gcTime: 1000 * 60 * 10,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useUserCollectionsLoader(fromUserId: string, searchRequest: SearchRequest) {
    return useQuery({
        queryKey: ['collections', 'list', 'user', fromUserId, searchRequest.text, searchRequest.sortType, searchRequest.skip, searchRequest.take],
        queryFn: () => getUserCollectionsAsync(fromUserId, searchRequest),

        enabled: !!fromUserId,
        retry: false,
        staleTime: 0,
        gcTime: 1000 * 60 * 10,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useCollectionsBySearchLoader(searchRequest: SearchRequest) {
    return useQuery({
        queryKey: ['collections', 'list', 'search', searchRequest.text, searchRequest.sortType, searchRequest.interactedOnly, searchRequest.skip, searchRequest.take],
        queryFn: () => getCollectionsBySearchAsync(searchRequest),

        retry: false,
        staleTime: 0,
        gcTime: 1000 * 60 * 10,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useMyCollectionsBySearchLoader(searchRequest: SearchRequest) {
    return useQuery({
        queryKey: ['collections', 'list', 'searchMy', searchRequest.text, searchRequest.sortType, searchRequest.interactedOnly, searchRequest.skip, searchRequest.take],
        queryFn: () => getMyCollectionsBySearchAsync(searchRequest),

        retry: false,
        staleTime: 0,
        gcTime: 1000 * 60 * 10,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useOpenCollectionsBySearchLoader(searchRequest: SearchRequest) {
    return useQuery({
        queryKey: ['collections', 'list', 'searchOpen', searchRequest.text, searchRequest.sortType, searchRequest.skip, searchRequest.take],
        queryFn: () => getOpenCollectionsBySearchAsync(searchRequest),

        retry: false,
        staleTime: 0,
        gcTime: 1000 * 60 * 10,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useAddCollection(addError?: (message: string) => void, addSuccess?: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: addCollectionAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['collections', 'list'] });
            if (addSuccess) addSuccess(t("AddToCollection.CreatedSuccessfully"));
        },
        onError: (error) => {
            if (addError) addError(error.message);
        },
    });
}

export function useCopyCollection(addError?: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: copyCollectionAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['collections', 'list'] });
        },
        onError: (error) => {
            if (addError) addError(error.message);
        },
    });
}

export function useRemoveCollection(collectionId: string, addError?: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => removeCollectionAsync(collectionId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['collections', 'list'] });
            queryClient.invalidateQueries({ queryKey: ['collections', collectionId] });
        },
        onError: (error) => {
            if (addError) addError(error.message);
        },
    });
}

export function useAddToCollection(collectionId?: string, addError?: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: addToCollectionAsync,
        onSuccess: (_, variables: UpdateCollectionItemRequest) => {
            const targetId = collectionId || variables.collectionId;
            queryClient.invalidateQueries({ queryKey: ['collections', 'list'] });
            if (targetId) {
                queryClient.invalidateQueries({ queryKey: ['collections', targetId] });
            }
        },
        onError: (error) => {
            if (addError) addError(error.message);
        },
    });
}

export function useRemoveFromCollection(collectionId?: string, addError?: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: removeFromCollectionAsync,
        onSuccess: (_, variables: UpdateCollectionItemRequest) => {
            const targetId = collectionId || variables.collectionId;
            queryClient.invalidateQueries({ queryKey: ['collections', 'list'] });
            if (targetId) {
                queryClient.invalidateQueries({ queryKey: ['collections', targetId] });
            }
        },
        onError: (error) => {
            if (addError) addError(error.message);
        },
    });
}

export function useSetCollectionAccess(collectionId: string, addError?: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (request: SetPrivacyCollectionRequest) => setCollectionAccessAsync(request),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['collections', collectionId, 'access'],
            });
            queryClient.invalidateQueries({
                queryKey: ['collections', collectionId],
            });
        },
        onError: (error) => {
            if (addError) addError(error.message);
        },
    });
}

export function useUpdateCollectionInformation(addError: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateCollectionInformationAsync,

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ['collections', 'list'],
            });

            queryClient.invalidateQueries({
                queryKey: ['collections', variables.collectionId],
            });
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}

export function useUpdateCollectionImage(addError: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateCollectionImageAsync,

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ['collections', 'list'],
            });

            queryClient.invalidateQueries({
                queryKey: ['collections', variables.collectionId],
            });
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}