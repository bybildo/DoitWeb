import type { AchievementOutput, UnlockedAchievementPayload } from "@app-types/types";
import { v4 as uuid } from "uuid";
import { useCallback, useEffect, useRef, useState } from "react";
import { setAchievementListener } from "@api/client";
import { useQueryClient } from "@tanstack/react-query";

const DEFAULT_DURATION_MS = 7000;
const STAGGER_DELAY_MS = 400;

export function useAchievementBuilder(durationMs = DEFAULT_DURATION_MS) {
    const [allAchievements, setAllAchievements] = useState<AchievementOutput[]>([]);
    const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
    const queryClient = useQueryClient();

    const removeAchievement = useCallback((id: string) => {
        const existingTimer = timersRef.current.get(id);
        if (existingTimer) {
            clearTimeout(existingTimer);
            timersRef.current.delete(id);
        }

        setAllAchievements(prev => prev.filter(item => item.id !== id));
    }, []);

    const addAchievements = useCallback((items: UnlockedAchievementPayload[]) => {
        if (!items.length) return;

        const mapped: AchievementOutput[] = items.map((item, index) => {
            const id = uuid();

            const timer = setTimeout(() => {
                removeAchievement(id);
            }, durationMs + index * STAGGER_DELAY_MS);

            timersRef.current.set(id, timer);

            return {
                id,
                code: item.code,
                level: item.level,
                isSecret: item.isSecret,
            };
        });

        setAllAchievements(prev => [...prev, ...mapped]);
        queryClient.invalidateQueries({ queryKey: ['achievements'] });
    }, [durationMs, removeAchievement]);

    useEffect(() => {
        setAchievementListener(addAchievements);

        return () => setAchievementListener(null);
    }, [addAchievements]);
    
    useEffect(() => {
        const timers = timersRef.current;
        return () => {
            timers.forEach(timer => clearTimeout(timer));
            timers.clear();
        };
    }, []);

    return { allAchievements, addAchievements, removeAchievement };
}

