import type { NotificationResponse } from "@api/dtos";
import type { TFunction } from "i18next";
import type { ReactNode } from "react";

export interface RenderedNotification {
    title: string;
    body: string;
    badge?: ReactNode;
}

type NotificationRenderer = (
    payload: any,
    lang: string,
    t: TFunction
) => RenderedNotification;

export const NOTIFICATION_RENDERERS: Record<string, NotificationRenderer> = {
    CustomMessage: (payload, lang) => {
        const translations = payload?.translations ?? {};
        const langKey = lang.toLowerCase().split("-")[0];

        const content =
            translations[langKey] ??
            translations["en"] ??
            Object.values(translations)[0] ??
            {};

        return {
            title: content.title ?? "",
            body: content.body ?? "",
        };
    },

    // Приклад на майбутнє, коли додаси нові типи в enum:
    // StudySummary: (payload, _lang, t) => ({
    //     title: t("notifications:studySummary.title"),
    //     body: t("notifications:studySummary.body", { count: payload?.lessonsCount ?? 0 }),
    // }),
};

export function resolveNotificationContent(item: NotificationResponse, lang: string, t: TFunction): RenderedNotification {
    const typeKey = String(item.type ?? "");
    const renderer = NOTIFICATION_RENDERERS[typeKey];

    if (!renderer) {
        return {
            title: t("Notifications.DefaultTitle"),
            body: typeof item.payload === "string" ? item.payload : "",
        };
    }

    return renderer(item.payload, lang, t);
}