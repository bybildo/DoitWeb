import {CardProgressStatusType} from "@api/dtos";
import { LearningMemorizationType } from "@app-types/types";

function compareStabilityDaysValue(type: LearningMemorizationType): number {
    switch (type) {
        case LearningMemorizationType.Quick:
            return 10.0;
        case LearningMemorizationType.Standard:
            return 30.0;
        case LearningMemorizationType.Deep:
            return 90.0;
        default:
            return 30.0;
    }
}

function compareRepetitionValue(type: LearningMemorizationType): number {
    switch (type) {
        case LearningMemorizationType.Quick:
            return 95;
        case LearningMemorizationType.Standard:
            return 90;
        case LearningMemorizationType.Deep:
            return 85;
        default:
            return 90;
    }
}

export function formateProgress(stability: number, memorization: LearningMemorizationType = LearningMemorizationType.Quick): number {
    if (stability === 0) return 0;

    const targetStabilityDays =
        compareStabilityDaysValue(memorization);

    const progress = (stability / targetStabilityDays) * 100;

    return Math.max(0, Math.min(Math.trunc(progress), 100));
}

export function formateProgressStatus(status: CardProgressStatusType, progress: number, memorization = LearningMemorizationType.Quick): CardProgressStatusType {
    if (status === CardProgressStatusType.New || status === CardProgressStatusType.Relearning) return status;

    if (progress < compareRepetitionValue(memorization)) return CardProgressStatusType.Learning;
    return CardProgressStatusType.Review;
}


