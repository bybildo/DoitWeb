// @ts-nocheck
export type CardImage = File | string | null;

export type CardInBuilder = {
    id: string;
    term?: string;
    definition?: string;
    hint?: string | null;
    position?: "Begin" | "Middle" | "End";
    termImage?: CardImage;
    definitionImage?: CardImage;
    termAudio?: CardAudio;
    definitionAudio?: CardAudio;
    isCustomTermAudio?: boolean;
    isCustomDefinitionAudio?: boolean;
};

export type InformationOutput = {
    id: string;
    message: string;
};

export type TextWithRoute = {
    text: string;
    route: string;
}

export type OptionalCard = {
    card: CardResponse,
    isCorrect: boolean
}

export type AddLessonCreationType = "new" | "draft" | "lesson";

export interface AchievementOutput {
    id: string;
    code: string;
    level: number;
    isSecret: boolean;
}

export type AchievementListener = (achievements: UnlockedAchievementPayload[]) => void;
export interface UnlockedAchievementPayload {
    code: AchievementCodeType;
    level: number;
    isSecret: boolean;
}

//Свагер не бачить схему, тому пишу тут
export interface AiLessonGeneratorWithFileRequest {
    topic: string;
    userPrompt?: string;
    cardsCount: number;
    fromLanguage?: string | null;
    toLanguage?: string | null;
    file: File;
}

// Свагер не бачить схему
export interface UpdateLessonImageRequest {
    lessonId: string;
    imageFile: File;
}


export interface UploadCardsAudioUpdate {
    lessonId: string;
    indexes: number[];
    sides: CardSideType[];
    files: File[];
}

export interface UpdateCollectionImageRequest {
    collectionId: string;
    imageFile: File;
}


export interface UploadUserImageRequest {
    image: File;
}

export type ParsedLessonExport = {
    topic?: string | null;
    title?: string | null;
    description?: string | null;
    lessonImageUrl?: string | null;
    createdAt?: string | null;
    tags?: string[] | null;
    fromLanguage?: string | null;
    toLanguage?: string | null;

    cards?: (CardResponse & {
        status?: string | null;
        stability?: number | null;
        difficulty?: number | null;
        nextRepetitionAtUtc?: string | null;
    })[];
};

export type ParsedLessonImport = {
    topic?: string | null;
    title?: string | null;
    description?: string | null;
    lessonImageUrl?: string | null;
    createdAt?: string | null;
    tags?: string[] | null;
    fromLanguage?: string | null;
    toLanguage?: string | null;

    cards: CardResponse[] | null;
};

