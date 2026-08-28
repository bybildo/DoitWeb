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
}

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
    lessonId : string;
    imageFile : File;
}

export interface UploadUserImageRequest {
    image : File;
}

