export type CardFieldError = {
    cardIds: string[];
    cardIndexes: number[];
};

export type LessonValidationErrors = {
    allErrors: string[] | undefined;
    titleError: string | undefined;
    descriptionError: string | undefined;
    cardsError: string | undefined;
    problemCards: CardFieldError | undefined;
    passwordError: string | undefined;
};

export type LessonValidationResult = { ok: true } | { ok: false; errors: LessonValidationErrors };
    