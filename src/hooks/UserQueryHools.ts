import { getMyUserInfoAsync, getStreakToolbarInfo, getUserInfoAsync, getUserSettings, updateNameAsync, updateUserImageAsync, updateUsernameAsync, updateUserSettings } from "@api/userApi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useMyUserInfoLoader() {
    return useQuery({
        queryKey: ['users', 'me'],
        queryFn: getMyUserInfoAsync,

        retry: false,
        staleTime: Infinity,
        gcTime: 1000 * 60 * 10,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useUpdateName(addError: (error: string) => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateNameAsync,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users', 'me'] });
    },

    onError: (error) => {
      addError(error.message);
    }
  });
}

export function useUpdateUserName(addError: (error: string) => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUsernameAsync,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users', 'me'] });
    },

    onError: (error) => {
      addError(error.message);
    }
  });
}

export function useUpdateImage(addError: (error: string) => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserImageAsync,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users', 'me'] });
    },

    onError: (error) => {
      addError(error.message);
    }
  });
}

export function useGetUserInfoAsync(userId: string) {
    return useQuery({
        queryKey: ['users', userId],
        queryFn: () => getUserInfoAsync(userId),
        retry: false,
        staleTime: Infinity,
        gcTime: 1000 * 60 * 10,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
}

export function useGetUserSettingsAsync() {
  return useQuery({
      queryKey: ['users', 'settings'],
      queryFn: () => getUserSettings(),
      retry: false,
      staleTime: Infinity,
      gcTime: 1000 * 60 * 10,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
  });
}

export function useUpdateUserSettings(addError: (error: string) => void) {
  const queryClient = useQueryClient();

  return useMutation({
      mutationFn: updateUserSettings,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['users', 'settings'] });
        queryClient.invalidateQueries({ queryKey: ['users', 'me', 'auth'] });
      },
      onError: (error) => {
        addError(error.message);
      }
  });
}

export function useStreakToolbarInfoAsync(addError: (error: string) => void, enabled: boolean) {
   return useQuery({
    queryKey: ['users', 'me', 'streak'],
    queryFn: () => getStreakToolbarInfo(),
    enabled,
    retry: false,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}