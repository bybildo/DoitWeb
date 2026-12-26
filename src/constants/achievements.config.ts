import { AchievementCodeType, type UserAchievementResponse } from "@api/dtos";
import type { UnlockedAchievementPayload } from "@app-types/types";
import FirstLessonIcon from "@components/icons/achievements/firstLesson";
import NetworkManipulationIcon from "@components/icons/achievements/networkManipulation";
import ReviewIcon from "@components/icons/achievements/review";
import SecretPlaceholderIcon from "@components/icons/achievements/secretPlaceholder";
import FirstQuizletImportIcon from "@components/icons/achievements/firstQuizletImport";
import AudioObsessedIcon from "@components/icons/achievements/audioObsessed";
import TrophyTapperIcon from "@components/icons/achievements/trophyTapper";
import NightOwlIcon from "@components/icons/achievements/nightOwl";
import NumberOfLessonIcon from "@components/icons/achievements/numberOfLesson";
import WelcomeBackIcon from "@components/icons/achievements/welcomeBack";
import LessonExporterIcon from "@components/icons/achievements/lessonExporter";
import LessonCreationErrorIcon from "@components/icons/achievements/lessonCreationError";
import OverchargedEnergyIcon from "@components/icons/achievements/overchargedEnergy";
import MaxFlameStreakIcon from "@components/icons/achievements/maxFlameStreak";
import OverdueReviewIcon from "@components/icons/achievements/overdueReview";
import DuplicateLessonTitleIcon from "@components/icons/achievements/duplicateLessonTitle";
import OnlyTitleEditIcon from "@components/icons/achievements/onlyTitleEdit";
import EarlyBirdDeadlineIcon from "@components/icons/achievements/earlyBirdDeadline";
import PolyglotIcon from "@components/icons/achievements/polyglot";
import AccuracyStreakIcon from "@components/icons/achievements/accuracyStreak";
import LessonGeneratedIcon from "@components/icons/achievements/lessonGenerated";

export interface AchievementLevelMeta {
    titleKey?: string;
    descriptionKey?: string;
    notificationKey?: string;
}

export interface AchievementMetaConfig {
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    titleKey: string;
    descriptionKey: string;
    notificationKey?: string;
    levels?: Record<number, AchievementLevelMeta>;
}

export interface ResolvedAchievementView {
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    titleKey: string;
    descriptionKey: string;
    baseDescriptionKey: string;
    notificationKey: string;
    hasLevelDescription: boolean;
}

export const SECRET_ACHIEVEMENT_META: ResolvedAchievementView = {
    icon: SecretPlaceholderIcon,
    titleKey: 'Achievements.Secret.Title',
    descriptionKey: 'Achievements.Secret.Description',
    baseDescriptionKey: 'Achievements.Secret.Description',
    notificationKey: 'Achievements.Secret.Description',
    hasLevelDescription: false,
};

export const ACHIEVEMENTS_CONFIG: Record<AchievementCodeType, AchievementMetaConfig> = {
    [AchievementCodeType.FirstLessonCreated]: {
        icon: FirstLessonIcon,
        titleKey: 'Achievements.FirstLessonCreated.Title',
        descriptionKey: 'Achievements.FirstLessonCreated.Description',
        notificationKey: 'Achievements.FirstLessonCreated.Notification',
    },
    [AchievementCodeType.ReviewCardsCount]: {
        icon: ReviewIcon,
        titleKey: 'Achievements.ReviewCardsCount.Title',
        descriptionKey: 'Achievements.ReviewCardsCount.Description',
        levels: {
            1: {
                titleKey: 'Achievements.ReviewCardsCount.Levels.1.Title',
                descriptionKey: 'Achievements.ReviewCardsCount.Levels.1.Description',
            },
            2: {
                titleKey: 'Achievements.ReviewCardsCount.Levels.2.Title',
                descriptionKey: 'Achievements.ReviewCardsCount.Levels.2.Description',
            },
            3: {
                titleKey: 'Achievements.ReviewCardsCount.Levels.3.Title',
                descriptionKey: 'Achievements.ReviewCardsCount.Levels.3.Description',
            },
        },
    },
    [AchievementCodeType.NetworkExplorer]: {
        icon: NetworkManipulationIcon,
        titleKey: 'Achievements.NetworkExplorer.Title',
        descriptionKey: 'Achievements.NetworkExplorer.Description',
        notificationKey: 'Achievements.NetworkExplorer.Notification',
    },
    [AchievementCodeType.FirstQuizletImport]: {
        icon: FirstQuizletImportIcon,
        titleKey: 'Achievements.FirstQuizletImport.Title',
        descriptionKey: 'Achievements.FirstQuizletImport.Description',
        notificationKey: 'Achievements.FirstQuizletImport.Notification',
    },
    [AchievementCodeType.AudioObsessed]: {
        icon: AudioObsessedIcon,
        titleKey: 'Achievements.AudioObsessed.Title',
        descriptionKey: 'Achievements.AudioObsessed.Description',
        notificationKey: 'Achievements.AudioObsessed.Notification',
    },
    [AchievementCodeType.TrophyTapper]: {
        icon: TrophyTapperIcon,
        titleKey: 'Achievements.TrophyTapper.Title',
        descriptionKey: 'Achievements.TrophyTapper.Description',
        notificationKey: 'Achievements.TrophyTapper.Notification',
    },
    [AchievementCodeType.NightOwl]: {
        icon: NightOwlIcon,
        titleKey: 'Achievements.NightOwl.Title',
        descriptionKey: 'Achievements.NightOwl.Description',
        notificationKey: 'Achievements.NightOwl.Notification',
    },
    [AchievementCodeType.NumberOfLesson]: {
        icon: NumberOfLessonIcon,
        titleKey: 'Achievements.NumberOfLesson.Title',
        descriptionKey: 'Achievements.NumberOfLesson.Description',
        levels: {
            1: {
                titleKey: 'Achievements.NumberOfLesson.Levels.1.Title',
                descriptionKey: 'Achievements.NumberOfLesson.Levels.1.Description',
            },
            2: {
                titleKey: 'Achievements.NumberOfLesson.Levels.2.Title',
                descriptionKey: 'Achievements.NumberOfLesson.Levels.2.Description',
            },
            3: {
                titleKey: 'Achievements.NumberOfLesson.Levels.3.Title',
                descriptionKey: 'Achievements.NumberOfLesson.Levels.3.Description',
            },
        },
    },
    [AchievementCodeType.WelcomeBack]: {
        icon: WelcomeBackIcon,
        titleKey: 'Achievements.WelcomeBack.Title',
        descriptionKey: 'Achievements.WelcomeBack.Description',
        notificationKey: 'Achievements.WelcomeBack.Notification',
    },
    [AchievementCodeType.LessonExporter]: {
        icon: LessonExporterIcon,
        titleKey: 'Achievements.LessonExporter.Title',
        descriptionKey: 'Achievements.LessonExporter.Description',
        notificationKey: 'Achievements.LessonExporter.Notification',
    },
    [AchievementCodeType.LessonCreationError]: {
        icon: LessonCreationErrorIcon,
        titleKey: 'Achievements.LessonCreationError.Title',
        descriptionKey: 'Achievements.LessonCreationError.Description',
        notificationKey: 'Achievements.LessonCreationError.Notification',
    },
    [AchievementCodeType.OverchargedEnergy]: {
        icon: OverchargedEnergyIcon,
        titleKey: 'Achievements.OverchargedEnergy.Title',
        descriptionKey: 'Achievements.OverchargedEnergy.Description',
        notificationKey: 'Achievements.OverchargedEnergy.Notification',
    },
    [AchievementCodeType.MaxFlameStreak]: {
        icon: MaxFlameStreakIcon,
        titleKey: 'Achievements.MaxFlameStreak.Title',
        descriptionKey: 'Achievements.MaxFlameStreak.Description',
        levels: {
            1: {
                titleKey: 'Achievements.MaxFlameStreak.Levels.1.Title',
                descriptionKey: 'Achievements.MaxFlameStreak.Levels.1.Description',
            },
            2: {
                titleKey: 'Achievements.MaxFlameStreak.Levels.2.Title',
                descriptionKey: 'Achievements.MaxFlameStreak.Levels.2.Description',
            },
            3: {
                titleKey: 'Achievements.MaxFlameStreak.Levels.3.Title',
                descriptionKey: 'Achievements.MaxFlameStreak.Levels.3.Description',
            },
            4: {
                titleKey: 'Achievements.MaxFlameStreak.Levels.4.Title',
                descriptionKey: 'Achievements.MaxFlameStreak.Levels.4.Description',
            },
        },
    },
    [AchievementCodeType.OverdueReview]: {
        icon: OverdueReviewIcon,
        titleKey: 'Achievements.OverdueReview.Title',
        descriptionKey: 'Achievements.OverdueReview.Description',
        notificationKey: 'Achievements.OverdueReview.Notification',
    },
    [AchievementCodeType.DuplicateLessonTitle]: {
        icon: DuplicateLessonTitleIcon,
        titleKey: 'Achievements.DuplicateLessonTitle.Title',
        descriptionKey: 'Achievements.DuplicateLessonTitle.Description',
        notificationKey: 'Achievements.DuplicateLessonTitle.Notification',
    },
    [AchievementCodeType.OnlyTitleEdit]: {
        icon: OnlyTitleEditIcon,
        titleKey: 'Achievements.OnlyTitleEdit.Title',
        descriptionKey: 'Achievements.OnlyTitleEdit.Description',
        notificationKey: 'Achievements.OnlyTitleEdit.Notification',
    },
    [AchievementCodeType.EarlyBirdDeadline]: {
        icon: EarlyBirdDeadlineIcon,
        titleKey: 'Achievements.EarlyBirdDeadline.Title',
        descriptionKey: 'Achievements.EarlyBirdDeadline.Description',
        notificationKey: 'Achievements.EarlyBirdDeadline.Notification',
    },
    [AchievementCodeType.Polyglot]: {
        icon: PolyglotIcon,
        titleKey: 'Achievements.Polyglot.Title',
        descriptionKey: 'Achievements.Polyglot.Description',
        notificationKey: 'Achievements.Polyglot.Notification',
    },
    [AchievementCodeType.AccuracyStreak]: {
        icon: AccuracyStreakIcon,
        titleKey: 'Achievements.AccuracyStreak.Title',
        descriptionKey: 'Achievements.AccuracyStreak.Description',
        levels: {
            1: {
                titleKey: 'Achievements.AccuracyStreak.Levels.1.Title',
                descriptionKey: 'Achievements.AccuracyStreak.Levels.1.Description',
            },
            2: {
                titleKey: 'Achievements.AccuracyStreak.Levels.2.Title',
                descriptionKey: 'Achievements.AccuracyStreak.Levels.2.Description',
            },
            3: {
                titleKey: 'Achievements.AccuracyStreak.Levels.3.Title',
                descriptionKey: 'Achievements.AccuracyStreak.Levels.3.Description',
            },
        },
    },
    [AchievementCodeType.LessonGenerated]: {
        icon: LessonGeneratedIcon,
        titleKey: 'Achievements.LessonGenerated.Title',
        descriptionKey: 'Achievements.LessonGenerated.Description',
        notificationKey: 'Achievements.LessonGenerated.Notification',
    },
};

function resolveAchievementMeta(code: AchievementCodeType | string | null | undefined, level: number): ResolvedAchievementView {
    if (!code || !(code in ACHIEVEMENTS_CONFIG)) {
        return SECRET_ACHIEVEMENT_META;
    }

    const base = ACHIEVEMENTS_CONFIG[code as AchievementCodeType];
    const targetLevel = level > 0 ? level : 1;
    const levelOverride = base.levels?.[targetLevel];
    const resolvedDescription = levelOverride?.descriptionKey ?? base.descriptionKey;

    return {
        icon: base.icon,
        titleKey: levelOverride?.titleKey ?? base.titleKey,
        descriptionKey: resolvedDescription,
        baseDescriptionKey: base.descriptionKey,
        notificationKey: levelOverride?.notificationKey ?? base.notificationKey ?? resolvedDescription,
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