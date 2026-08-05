import { useCallback, useState, useRef, useEffect } from 'react';
import { MAX_CARD_LENGTH } from '@constants/length';
import type { CardInBuilder } from '@app-types/types';
import { v4 as guid } from 'uuid';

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
            const hasContent = value.trim() !== '';
            const canAddMore = prevCards.length < MAX_CARD_LENGTH;

            if (isLastCard && hasContent && canAddMore) {
                updatedCards.push({ id: guid(), term: '', definition: '', position: 'End' });
            }

            return recalculateCards(updatedCards);
        });
    }, []);

    const swapCards = useCallback(() => {
        setCards(prevCards =>
            prevCards.map(card => ({ ...card, term: card.definition, definition: card.term, hint: null }))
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

    const addCards = useCallback((newCards: { term: string, definition: string }[]) => {
        setCards(prev => {
            const keptCards = prev.filter(card =>
                card.term!.trim() !== '' || card.definition!.trim() !== ''
            );

            const mappedNewCards = newCards.map<CardInBuilder>(card => ({
                id: guid(),
                term: card.term,
                definition: card.definition,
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

    return { cards, updateCard, swapCards, deleteCard, addCard, addCards };
}