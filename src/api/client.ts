// client.ts
import type { AchievementListener, UnlockedAchievementPayload } from '@app-types/types';
import axios from 'axios';

/*Оновлення dtos:
$env:NODE_TLS_REJECT_UNAUTHORIZED=0; npx swagger-typescript-api generate -p https://localhost:5000/swagger/v1/swagger.json -o ./src/api -n dtos.ts --no-client
*/

export const apiClient = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json'
    },
    withCredentials: true
});

apiClient.interceptors.request.use(
    (config) => {
        config.headers['X-Timezone'] = Intl.DateTimeFormat().resolvedOptions().timeZone;
        return config;
    },
    (error) => Promise.reject(error)
);

let onAchievementsUnlocked: AchievementListener | null = null;
export const setAchievementListener = (listener: AchievementListener | null) => {
    onAchievementsUnlocked = listener;
};


apiClient.interceptors.response.use(
    (response) => {
        const rawHeader = response.headers['x-unlocked-achievements'];

        if (rawHeader && onAchievementsUnlocked) {
            try {
                const jsonString = atob(rawHeader);
                const unlocked: UnlockedAchievementPayload[] = JSON.parse(jsonString);

                if (Array.isArray(unlocked) && unlocked.length > 0) {
                    onAchievementsUnlocked(unlocked);
                }
            } catch (error) {
                console.error('Failed to parse X-Unlocked-Achievements header:', error);
            }
        }

        return response;
    },
    (error) => Promise.reject(error)
);