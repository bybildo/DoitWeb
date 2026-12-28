import type { GetMyNotificationRequest, NotificationResponse } from "@api/dtos";
import { deleteNotification, getNotifications, markNotificationAsRead } from "@api/notificationApi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useNotificationsLoader(params: GetMyNotificationRequest = { unreadOnly: true, skip: 0, take: 10 }, enabled: boolean = true) {
    return useQuery({
        queryKey: ["notifications", params],
        queryFn: () => getNotifications(params),

        enabled,
        retry: false,
        staleTime: 1000 * 60 * 2,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useMarkNotificationReadMutation() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: markNotificationAsRead,
        retry: false,
        onSuccess: (_data, id) => {
            queryClient.setQueriesData<NotificationResponse[]>(
                { queryKey: ["notifications"] },
                (old) => old?.map((n) => (n.id === id ? { ...n, isRead: true } : n))
            );
            queryClient.invalidateQueries({ queryKey: ['users', 'me', 'auth'] });
        },
    });

    const markAsRead = (id: number) => {
        if (mutation.isPending) {
            return;
        }
        mutation.mutate(id);
    };

    return {
        ...mutation,
        markAsRead,
    };
}

export function useDeleteNotificationMutation() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: deleteNotification,
        retry: false,
        onSuccess: (_data, id) => {
            queryClient.setQueriesData<NotificationResponse[]>(
                { queryKey: ["notifications"] },
                (old) => old?.filter((n) => n.id !== id)
            );
            queryClient.invalidateQueries({ queryKey: ['users', 'me', 'auth'] });
        },
    });

    const remove = (id: number) => {
        if (mutation.isPending) {
            return;
        }
        mutation.mutate(id);
    };

    return {
        ...mutation,
        remove,
    };
}