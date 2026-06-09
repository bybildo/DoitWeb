import type { CardInBuilder } from "@app-types/CardInBuilder";
import type { CardFieldError, LessonValidationErrors, LessonValidationResult } from "./AddLessonValidation.type";
import { MAX_CARD_LENGTH, MAX_DESCRIPTION_LENGTH, MAX_LETTER_IN_CARD_LENGTH, MAX_TITLE_LENGTH } from "@constants/length";

function validateFieldCards(cards: CardInBuilder[]): CardFieldError {
    const result: CardFieldError = { cardIds: [], cardIndexes: [] };

    cards.forEach((card, index) => {
        if (card.term?.trim() == '' || card.definition?.trim() == '') {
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

export function validateLesson(title: string, description: string, cards: CardInBuilder[]): LessonValidationResult {
    const lessonValidationErrors: LessonValidationErrors = { titleError: undefined, descriptionError: undefined, cardsError: undefined, problemCards: undefined };

    if (title.trim() == '')
        lessonValidationErrors.titleError = 'TitleBlank';

    if (title.length > MAX_TITLE_LENGTH)
        lessonValidationErrors.descriptionError = 'TitleTooLong';

    if (description.length > MAX_DESCRIPTION_LENGTH)
        lessonValidationErrors.descriptionError = 'DescriptionTooLong';

    if (cards.length == 0)
        lessonValidationErrors.cardsError = 'CardsBlank';

    if (cards.length > MAX_CARD_LENGTH)
        lessonValidationErrors.cardsError = 'CardsTooMany';

    const notFieldCards = validateFieldCards(cards);
    if (notFieldCards.cardIds.length > 0)
        lessonValidationErrors.cardsError = 'CardsNotField';

    const oversizedCards = validateSizedCards(cards);
    if (oversizedCards.cardIds.length > 0)
        lessonValidationErrors.cardsError = 'CardsTooLong';

    if (notFieldCards.cardIds.length > 0 && oversizedCards.cardIds.length > 0) {
        lessonValidationErrors.cardsError = 'NotFieldAndTooLongCards';
    }

    const mergedCards: CardFieldError = {
        cardIds: [...new Set([...oversizedCards.cardIds, ...notFieldCards.cardIds])],
        cardIndexes: [...new Set([...oversizedCards.cardIndexes, ...notFieldCards.cardIndexes,])],
    };

    if (hasLessonErrors(lessonValidationErrors)) {
        return {
            ok: false, errors: {
                titleError: lessonValidationErrors.titleError,
                descriptionError: lessonValidationErrors.descriptionError,
                cardsError: lessonValidationErrors.cardsError, 
                problemCards: mergedCards
            }
        };
    } else {
        return { ok: true };
    }
}

function hasLessonErrors(errors: LessonValidationErrors): boolean {
    return errors.titleError !== undefined
        || errors.descriptionError !== undefined
        || errors.cardsError !== undefined;
}
