import type { UserAchievementResponse } from "@api/dtos";
import type { UnlockedAchievementPayload } from "@app-types/types";
import FirstLessonIcon from "@components/icons/achievements/firstLesson";
import NetworkManipulationIcon from "@components/icons/achievements/networkManipulation";
import ReviewLvl1Icon from "@components/icons/achievements/reviewLvl1";
import ReviewLvl2Icon from "@components/icons/achievements/reviewLvl2";
import ReviewLvl3Icon from "@components/icons/achievements/reviewLvl3";
import SecretPlaceholderIcon from "@components/icons/achievements/secretPlaceholder";

export interface AchievementLevelMeta {
    icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    titleKey?: string;
    descriptionKey?: string;
}

export interface AchievementMetaConfig {
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    titleKey: string;
    descriptionKey: string;
    levels?: Record<number, AchievementLevelMeta>;
}

export interface ResolvedAchievementView {
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    titleKey: string;
    descriptionKey: string;
    baseDescriptionKey: string;
    hasLevelDescription: boolean;
}

export const SECRET_ACHIEVEMENT_META: ResolvedAchievementView = {
    icon: SecretPlaceholderIcon,
    titleKey: 'Achievements.Secret.Title',
    descriptionKey: 'Achievements.Secret.Description',
    baseDescriptionKey: 'Achievements.Secret.Description',
    hasLevelDescription: false,
};

export const ACHIEVEMENTS_CONFIG: Record<string, AchievementMetaConfig> = {
    FirstLessonCreated: {
        icon: FirstLessonIcon,
        titleKey: 'Achievements.FirstLessonCreated.Title',
        descriptionKey: 'Achievements.FirstLessonCreated.Description',
    },
    ReviewCardsCount: {
        icon: ReviewLvl1Icon,
        titleKey: 'Achievements.ReviewCardsCount.Title',
        descriptionKey: 'Achievements.ReviewCardsCount.Description',
        levels: {
            1: {
                icon: ReviewLvl1Icon,
                titleKey: 'Achievements.ReviewCardsCount.Levels.1.Title',
                descriptionKey: 'Achievements.ReviewCardsCount.Levels.1.Description',
            },
            2: {
                icon: ReviewLvl2Icon,
                titleKey: 'Achievements.ReviewCardsCount.Levels.2.Title',
                descriptionKey: 'Achievements.ReviewCardsCount.Levels.2.Description',
            },
            3: {
                icon: ReviewLvl3Icon,
                titleKey: 'Achievements.ReviewCardsCount.Levels.3.Title',
                descriptionKey: 'Achievements.ReviewCardsCount.Levels.3.Description',
            },
        },
    },
    NetworkManipulation: {
        icon: NetworkManipulationIcon,
        titleKey: 'Achievements.NetworkManipulation.Title',
        descriptionKey: 'Achievements.NetworkManipulation.Description',
    },
};

function resolveAchievementMeta(code: string | null, level: number): ResolvedAchievementView {
    if (!code) {
        return SECRET_ACHIEVEMENT_META;
    }

    const base = ACHIEVEMENTS_CONFIG[code];
    if (!base) {
        return SECRET_ACHIEVEMENT_META;
    }

    const targetLevel = level > 0 ? level : 1;
    const levelOverride = base.levels?.[targetLevel];
    const resolvedDescription = levelOverride?.descriptionKey ?? base.descriptionKey;

    return {
        icon: levelOverride?.icon ?? base.icon,
        titleKey: levelOverride?.titleKey ?? base.titleKey,
        descriptionKey: resolvedDescription,
        baseDescriptionKey: base.descriptionKey,
        hasLevelDescription: resolvedDescription !== base.descriptionKey,
    };
}

export function getAchievementNotification(payload: UnlockedAchievementPayload): ResolvedAchievementView {
    return resolveAchievementMeta(payload.code, payload.level);
}

export function getAchievementCardMeta(item: UserAchievementResponse): ResolvedAchievementView {
    if (item.isSecret && !item.isUnlocked) {
        return SECRET_ACHIEVEMENT_META;
    }

    return resolveAchievementMeta(item.code, item.unlockedLevel);
}