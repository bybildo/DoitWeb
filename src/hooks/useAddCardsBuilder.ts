import { useCallback, useState, useRef, useEffect } from 'react';
import { MAX_CARD_LENGTH } from '@constants/length';
import type { CardInBuilder } from '@app-types/types';
import { v4 as guid } from 'uuid';
import type { CardResponse } from '@api/dtos';

function getCardPosition(index: number, length: number): CardInBuilder['position'] {
    if (length === 1) return 'Begin';
    if (index === 0) return 'Begin';
    if (index === length - 1) return 'End';
    return 'Middle';
}

const recalculateCards = (cards: CardInBuilder[]): CardInBuilder[] => {
    var changed = recalculatePositions(cards);
    changed = recalculateHints(changed);
    return changed;
};

const recalculatePositions = (cards: CardInBuilder[]): CardInBuilder[] => {
    let changed = false;

    const result = cards.map((card, index) => {
        const position = getCardPosition(index, cards.length);
        if (card.position === position) return card;
        changed = true;
        return { ...card, position };
    });

    return changed ? result : cards;
};

const recalculateHints = (cards: CardInBuilder[]): CardInBuilder[] => {
    let changed = false;

    const result = cards.map((card) => {
        if (!card.definition) return card;

        if (card.hint === null) return card;

        changed = true;
        return { ...card, hint: null };
    });

    return changed ? result : cards;
};

export function useAddCardsBuilder() {
    const [cards, setCards] = useState<CardInBuilder[]>([
        { id: guid(), term: '', definition: '', hint: null, position: 'Begin' }
    ]);

    const prevLengthRef = useRef(cards.length);
    useEffect(() => {
        if (cards.length > prevLengthRef.current) {
            setTimeout(() => {
                window.scrollBy({ top: 200, behavior: 'smooth' });
            }, 50);
        }
        prevLengthRef.current = cards.length;
    }, [cards.length]);

    const updateCard = useCallback((id: string, key: keyof CardInBuilder, value: string) => {
        setCards(prevCards => {
            const index = prevCards.findIndex(card => card.id === id);
            if (index === -1) return prevCards;

            const updatedCards = [...prevCards];
            updatedCards[index] = { ...updatedCards[index], [key]: value };

            const isLastCard = index === prevCards.length - 1;
            const hasContent = typeof value === 'string' && value.trim() !== '';
            const canAddMore = prevCards.length < MAX_CARD_LENGTH;

            if (isLastCard && hasContent && canAddMore) {
                updatedCards.push({
                    id: guid(),
                    term: '',
                    definition: '',
                    position: 'End',
                });
            }

            return recalculateCards(updatedCards);
        });
    }, []);

    const swapCards = useCallback(() => {
        setCards(prevCards =>
            prevCards.map(card => ({
                ...card,
                term: card.definition,
                definition: card.term,
                termImage: card.definitionImage,
                definitionImage: card.termImage,
                termAudio: card.definitionAudio,
                definitionAudio: card.termAudio,
                isCustomTermAudio: card.isCustomDefinitionAudio,
                isCustomDefinitionAudio: card.isCustomTermAudio,
                hint: null
            }))
        );
    }, []);

    const deleteCard = useCallback((idToDelete: string) => {
        setCards(prev => {
            if (prev.length <= 1) return prev;

            const filtered = prev.filter(card => card.id !== idToDelete);
            return recalculateCards(filtered);
        });
    }, []);

    const addCard = useCallback(() => {
        setCards(prev => {
            if (prev.length >= MAX_CARD_LENGTH) return prev;
            return recalculateCards([...prev, { id: guid(), term: '', definition: '', position: 'End' }]);
        });
    }, []);

    const addCards = useCallback((newCards: CardResponse[], isClear: boolean = false) => {
        setCards(prev => {
            const keptCards = isClear
                ? []
                : prev.filter(card =>
                    card.term!.trim() !== '' ||
                    card.definition!.trim() !== ''
                );

            const mappedNewCards = newCards.map<CardInBuilder>(card => ({
                id: guid(),
                term: card.term ?? '',
                definition: card.definition ?? '',
                termImage: card.termImageUrl ?? null,
                definitionImage: card.definitionImageUrl ?? null,
                termAudio: card.isCustomTermAudio ? (card.termAudioUrl ?? null) : null,
                definitionAudio: card.isCustomDefinitionAudio ? (card.definitionAudioUrl ?? null) : null,
                isCustomTermAudio: card.isCustomTermAudio ?? false,
                isCustomDefinitionAudio: card.isCustomDefinitionAudio ?? false,
                position: 'Middle'
            }));

            const combined = [...keptCards, ...mappedNewCards];

            if (combined.length < MAX_CARD_LENGTH) {
                combined.push({ id: guid(), term: '', definition: '', position: 'End' });
            }

            const limitedCards = combined.slice(0, MAX_CARD_LENGTH);

            return recalculateCards(limitedCards);
        });
    }, []);


    const ensureTrailingEmptyCard = (cards: CardInBuilder[]): CardInBuilder[] => {
        if (cards.length === 0) {
            return [{ id: guid(), term: '', definition: '', hint: null, position: 'Begin' }];
        }

        const last = cards[cards.length - 1];
        const lastHasContent = (last.term?.trim() ?? '') !== '' || (last.definition?.trim() ?? '') !== '';

        if (lastHasContent && cards.length < MAX_CARD_LENGTH) {
            return [...cards, { id: guid(), term: '', definition: '', hint: null, position: 'End' }];
        }

        return cards;
    };

    const clearAllTerms = useCallback(() => {
        setCards(prev => {
            const cleared = prev.map(card => ({ ...card, term: '' }));
            return recalculateCards(cleared);
        });
    }, []);

    const clearAllDefinitions = useCallback(() => {
        setCards(prev => {
            const cleared = prev.map(card => ({ ...card, definition: '' }));
            return recalculateCards(cleared);
        });
    }, []);

    const removeEmptyCards = useCallback(() => {
        setCards(prev => {
            const filtered = prev.filter(card =>
                (card.term?.trim() ?? '') !== '' || (card.definition?.trim() ?? '') !== ''
            );
            return recalculateCards(ensureTrailingEmptyCard(filtered));
        });
    }, []);

    const removeAllCards = useCallback(() => {
        setCards([{ id: guid(), term: '', definition: '', hint: null, position: 'Begin' }]);
    }, []);

    const removeDuplicates = useCallback(() => {
        setCards(prev => {
            const seen = new Set<string>();
            const deduped: CardInBuilder[] = [];

            for (const card of prev) {
                const key = (card.term ?? '').trim().toLowerCase();

                // Порожні терміни (незаповнена картка в кінці) не рахуємо дублікатами
                if (key === '' || !seen.has(key)) {
                    if (key !== '') seen.add(key);
                    deduped.push(card);
                }
            }

            return recalculateCards(ensureTrailingEmptyCard(deduped));
        });
    }, []);

    const sortAlphabetically = useCallback(() => {
        setCards(prev => {
            const withContent = prev.filter(card =>
                (card.term?.trim() ?? '') !== '' || (card.definition?.trim() ?? '') !== ''
            );
            const empty = prev.filter(card =>
                (card.term?.trim() ?? '') === '' && (card.definition?.trim() ?? '') === ''
            );

            const sorted = [...withContent].sort((a, b) =>
                (a.term ?? '').localeCompare(b.term ?? '', undefined, { sensitivity: 'base' })
            );

            const result = empty.length > 0 ? [...sorted, empty[0]] : ensureTrailingEmptyCard(sorted);
            return recalculateCards(result);
        });
    }, []);

    const setCardImage = useCallback(
        (id: string, field: 'term' | 'definition', file: File | string | null) => {
            setCards(prevCards => {
                const index = prevCards.findIndex(card => card.id === id);
                if (index === -1) return prevCards;

                const key = field === 'term' ? 'termImage' : 'definitionImage';

                const updatedCards = [...prevCards];
                updatedCards[index] = {
                    ...updatedCards[index],
                    [key]: file,
                };

                const isLastCard = index === prevCards.length - 1;
                const hasImage = Boolean(file);
                const canAddMore = prevCards.length < MAX_CARD_LENGTH;

                if (isLastCard && hasImage && canAddMore) {
                    updatedCards.push({
                        id: guid(),
                        term: '',
                        definition: '',
                        hint: null,
                        position: 'End',
                    });
                }

                return recalculateCards(updatedCards);
            });
        },
        []
    );

    const setCardAudio = useCallback(
        (id: string, field: 'term' | 'definition', file: File | null) => {
            setCards(prevCards => {
                const index = prevCards.findIndex(card => card.id === id);
                if (index === -1) return prevCards;

                const audioKey = field === 'term' ? 'termAudio' : 'definitionAudio';
                const customFlagKey = field === 'term' ? 'isCustomTermAudio' : 'isCustomDefinitionAudio';

                const updatedCards = [...prevCards];
                updatedCards[index] = {
                    ...updatedCards[index],
                    [audioKey]: file,
                    [customFlagKey]: file !== null, // true при додаванні, false при видаленні (поверне TTS)
                };

                const isLastCard = index === prevCards.length - 1;
                const hasAudio = file instanceof File;
                const canAddMore = prevCards.length < MAX_CARD_LENGTH;

                if (isLastCard && hasAudio && canAddMore) {
                    updatedCards.push({
                        id: guid(),
                        term: '',
                        definition: '',
                        hint: null,
                        position: 'End',
                    });
                }

                return recalculateCards(updatedCards);
            });
        },
        []
    );

    const moveCard = useCallback((id: string, newIndex: number) => {
        setCards(prev => {
            const currentIndex = prev.findIndex(c => c.id === id);
            if (currentIndex === -1) return prev;

            const lastCard = prev[prev.length - 1];
            const isLastCardEmpty = (lastCard.term?.trim() ?? '') === '' && (lastCard.definition?.trim() ?? '') === '';

            const maxAllowedIndex = isLastCardEmpty ? Math.max(0, prev.length - 2) : prev.length - 1;
            if (isLastCardEmpty && currentIndex === prev.length - 1) return prev;

            const clampedIndex = Math.max(0, Math.min(newIndex, maxAllowedIndex));
            if (clampedIndex === currentIndex) return prev;

            const updated = [...prev];
            const [moved] = updated.splice(currentIndex, 1);
            updated.splice(clampedIndex, 0, moved);

            return recalculateCards(updated);
        });
    }, []);

    return {
        cards, updateCard, swapCards, deleteCard, addCard, addCards, clearAllTerms, clearAllDefinitions,
        removeEmptyCards, removeAllCards, removeDuplicates, sortAlphabetically, setCardImage, moveCard, setCardAudio
    };
};