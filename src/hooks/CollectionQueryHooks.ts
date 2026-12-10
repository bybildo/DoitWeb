import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { GetFsrsCardsRequest, PaginationRequest, SearchRequest, SetPrivacyCollectionRequest, UpdateCollectionItemRequest } from "@api/dtos";
import { addCollectionAsync, addToCollectionAsync, copyCollectionAsync, getCardsListAsync, getCollectionAccessAsync, getCollectionAsync, getFsrsCardsListAsync, getLastOpenCollectionsAsync, getMyCollectionsAsync, getUserCollectionsAsync, moveToRootAsync, removeCollectionAsync, removeFromCollectionAsync, setCollectionAccessAsync, subscribeCollectionAsync, unsubscribeCollectionAsync, updateCollectionImageAsync, updateCollectionInformationAsync } from "@api/collectionsApi";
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

export function useAddCollection(addError?: (message: string) => void, addSuccess?: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: addCollectionAsync,
        onSuccess: (_, obj) => {
            queryClient.invalidateQueries({ queryKey: ['collections', 'list'] });
            queryClient.invalidateQueries({ queryKey: ["search", "collections"] });
            queryClient.invalidateQueries({ queryKey: ["collections", obj.parentId] });

            if (addSuccess) addSuccess(t("AddToCollection.CreatedSuccessfully"));
        },
        onError: (error) => {
            if (addError) addError(error.message);
        },
    });
}

export function useCopyCollection(addError?: (message: string) => void, addSuccess?: () => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: copyCollectionAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['collections', 'list'] });
            queryClient.invalidateQueries({ queryKey: ["search", "collections"] });
            if (addSuccess) addSuccess();
        },
        onError: (error) => {
            if (addError) addError(error.message);
        },
    });
}

export function useRemoveCollection(addError?: (message: string) => void, parentCollectionId?: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: removeCollectionAsync,
        onSuccess: (collectionId) => {
            queryClient.invalidateQueries({ queryKey: ['collections', 'list'] });
            queryClient.invalidateQueries({ queryKey: ['collections', collectionId] });
            if (parentCollectionId) queryClient.invalidateQueries({ queryKey: ["collections", parentCollectionId] });
        },
        onError: (error) => {
            if (addError) addError(error.message);
        },
    });
}

export function useMoveToRoot(parentCollectionId?: string, addError?: (message: string) => void, useSuccess?: () => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: moveToRootAsync,
        onSuccess: (collectionId) => {
            queryClient.invalidateQueries({ queryKey: ['collections', 'list'] });
            queryClient.invalidateQueries({ queryKey: ['collections', parentCollectionId] });
            queryClient.invalidateQueries({ queryKey: ['collections', collectionId] });
            queryClient.invalidateQueries({ queryKey: ["search", "collections"], });

            if (useSuccess) useSuccess();
        },
        onError: (error) => {
            if (addError) addError(error.message);
        },
    });
}

export function useAddToCollection(addError?: (message: string) => void, onSuccess?: () => void, parentCollectionId?: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: addToCollectionAsync,
        onSuccess: (_, variables: UpdateCollectionItemRequest) => {
            const targetId = variables.collectionId;
            const parentId = parentCollectionId!;
            queryClient.invalidateQueries({ queryKey: ['collections', 'list'] });
            if (targetId) {
                queryClient.invalidateQueries({ queryKey: ['collections', targetId] });
            }
            if (parentId) {
                queryClient.invalidateQueries({ queryKey: ['collections', parentId] });
            }
            for (const collectionId of variables.collectionIds || []) {
                queryClient.invalidateQueries({ queryKey: ['collections', collectionId] });
            }
            for (const lessonId of variables.lessonIds || []) {
                queryClient.invalidateQueries({ queryKey: ['lessons', lessonId] });
            }
            queryClient.invalidateQueries({ queryKey: ["search", "collections"], });
            queryClient.invalidateQueries({ queryKey: ["search", "lessons"], });

            if (onSuccess) onSuccess();
        },
        onError: (error) => {
            if (addError) addError(error.message);
        },
    });
}

export function useRemoveFromCollection(addError?: (message: string) => void, parentCollectionId?: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: removeFromCollectionAsync,
        onSuccess: (_, variables: UpdateCollectionItemRequest) => {
            const targetId = variables.collectionId;
            queryClient.invalidateQueries({ queryKey: ['collections', 'list'] });
            if (targetId) {
                queryClient.invalidateQueries({ queryKey: ['collections', targetId] });
            }
            if (parentCollectionId) {
                queryClient.invalidateQueries({ queryKey: ['collections', parentCollectionId] });
            }
            queryClient.invalidateQueries({queryKey: ["search", "collections"]});
            queryClient.invalidateQueries({ queryKey: ["search", "lessons"], });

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

            queryClient.invalidateQueries({
                queryKey: ["search", "collections"],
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

export function useSubscribeCollection(addError: (message: string) => void, addSuccess?: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: subscribeCollectionAsync,

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ['collections', variables.parentCollectionId],
            });

            queryClient.invalidateQueries({
                queryKey: ["search", "collections"],
            });

            queryClient.invalidateQueries({
                queryKey: ['collections', 'list'],
            });

            if (addSuccess) addSuccess(t("Collection.Toolbar.UnsubscribeSuccess"));
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}

export function useUnsubscribeCollection(addError: (message: string) => void, addSuccess?: (message: string) => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: unsubscribeCollectionAsync,

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ['collections', variables.parentCollectionId],
            });

            queryClient.invalidateQueries({
                queryKey: ["search", "collections"],
            });

            queryClient.invalidateQueries({
                queryKey: ['collections', 'list'],
            });

            if (addSuccess) addSuccess(t("Collection.Toolbar.UnsubscribeSuccess"));
        },

        onError: (error) => {
            addError(error.message);
        }
    });
}

export function useCardsListLoader(collectionId: string) {
    return useQuery({
        queryKey: ['cards', collectionId],
        queryFn: () => getCardsListAsync(collectionId),

        enabled: !!collectionId,
        retry: false,
        staleTime: Infinity,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useFsrsCardsListLoader(request: GetFsrsCardsRequest) {
    return useQuery({
        queryKey: ["fsrs-cards", request], 
        queryFn: () => getFsrsCardsListAsync(request),

        enabled: !!request.contentId,
        retry: false,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}