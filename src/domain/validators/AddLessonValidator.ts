import { MAX_PASSWORD_LENGTH } from './../../constants/length';
import type { CardInBuilder } from "@app-types/types";
import type { CardFieldError, LessonValidationErrors, LessonValidationResult } from "./AddLessonValidation.type";
import { MAX_CARD_LENGTH, MAX_DESCRIPTION_LENGTH, MAX_LETTER_IN_CARD_LENGTH, MAX_TITLE_LENGTH } from "@constants/length";
import { PrivacyType } from "@api/dtos";

function validateFieldCards(cards: CardInBuilder[]): CardFieldError {
    const result: CardFieldError = { cardIds: [], cardIndexes: [] };

    cards.forEach((card, index) => {
        if ((card.term?.trim() == '' && card.termImage == null) || (card.definition?.trim() == '' && card.definitionImage == null)) {
            result.cardIds.push(card.id);
            result.cardIndexes.push(index);
        }
    });

    return result;
}

function validateSizedCards(cards: CardInBuilder[]): CardFieldError {
    const result: CardFieldError = { cardIds: [], cardIndexes: [] };

    cards.forEach((card, index) => {
        if ((card.term?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH || (card.definition?.length ?? 0) > MAX_LETTER_IN_CARD_LENGTH) {
            result.cardIds.push(card.id);
            result.cardIndexes.push(index);
        }
    });

    return result;
}

export function validateLesson(title: string, description: string, cards: CardInBuilder[], privacyType: PrivacyType, password: string): LessonValidationResult {
    const lessonValidationErrors: LessonValidationErrors = { allErrors: undefined, passwordError: undefined, titleError: undefined, descriptionError: undefined, cardsError: undefined, problemCards: undefined };

    if (title.trim() == '')
        lessonValidationErrors.titleError = 'AddLesson.Errors.TitleBlank';

    if (title.length > MAX_TITLE_LENGTH)
        lessonValidationErrors.titleError = 'AddLesson.Errors.TitleTooLong';

    if (description.length > MAX_DESCRIPTION_LENGTH)
        lessonValidationErrors.descriptionError = 'AddLesson.Errors.DescriptionTooLong';

    if (privacyType === PrivacyType.ByPassword && password.trim() === '') {
        lessonValidationErrors.passwordError = 'AddLesson.Errors.PasswordBlank';
    }

    if (privacyType === PrivacyType.ByPassword && password.length > MAX_PASSWORD_LENGTH) {
        lessonValidationErrors.passwordError = 'AddLesson.Errors.PasswordTooLong';
    }

    if (cards.length == 0)
        lessonValidationErrors.cardsError = 'AddLesson.Errors.CardsBlank';

    if (cards.length > MAX_CARD_LENGTH)
        lessonValidationErrors.cardsError = 'AddLesson.Errors.CardsTooMany';

    const notFieldCards = validateFieldCards(cards);
    if (notFieldCards.cardIds.length > 0)
        lessonValidationErrors.cardsError = 'AddLesson.Errors.CardsNotField';

    const oversizedCards = validateSizedCards(cards);
    if (oversizedCards.cardIds.length > 0)
        lessonValidationErrors.cardsError = 'AddLesson.Errors.CardsTooLong';

    if (notFieldCards.cardIds.length > 0 && oversizedCards.cardIds.length > 0) {
        lessonValidationErrors.cardsError = 'AddLesson.Errors.NotFieldAndTooLongCards';
    }

    const mergedCards: CardFieldError = {
        cardIds: [...new Set([...oversizedCards.cardIds, ...notFieldCards.cardIds])],
        cardIndexes: [...new Set([...oversizedCards.cardIndexes, ...notFieldCards.cardIndexes,])],
    };

    if (hasLessonErrors(lessonValidationErrors)) {
        return {
            ok: false, errors: {
                allErrors: getAllErrors(lessonValidationErrors),
                titleError: lessonValidationErrors.titleError,
                descriptionError: lessonValidationErrors.descriptionError,
                cardsError: lessonValidationErrors.cardsError,
                problemCards: mergedCards,
                passwordError: lessonValidationErrors.passwordError
            }
        };
    } else {
        return { ok: true };
    }
}

function hasLessonErrors(errors: LessonValidationErrors): boolean {
    return errors.titleError !== undefined
        || errors.descriptionError !== undefined
        || errors.cardsError !== undefined
        || errors.passwordError !== undefined;
}

function getAllErrors(lessonValidationErrors: LessonValidationErrors): string[] {
    var messages: string[] = [];
    if (lessonValidationErrors.titleError !== undefined) messages.push(lessonValidationErrors.titleError);
    if (lessonValidationErrors.descriptionError !== undefined) messages.push(lessonValidationErrors.descriptionError);
    if (lessonValidationErrors.cardsError !== undefined) messages.push(lessonValidationErrors.cardsError);
    if (lessonValidationErrors.passwordError !== undefined) messages.push(lessonValidationErrors.passwordError);
    console.log(messages);
    return messages;
}