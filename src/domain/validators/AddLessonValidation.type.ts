export type CardFieldError = {
    cardIds: string[];
    cardIndexes: number[];
};

export type LessonValidationErrors = {
    titleError: string | undefined;
    descriptionError: string | undefined;
    cardsError: string | undefined;
    problemCards: CardFieldError | undefined;
};

export type LessonValidationResult = { ok: true } | { ok: false; errors: LessonValidationErrors };
