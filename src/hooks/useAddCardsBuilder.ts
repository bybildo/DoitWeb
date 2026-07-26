import { useCallback, useState } from 'react';
import { MAX_CARD_LENGTH } from '@constants/length';
import type { CardInBuilder } from '@app-types/types';
import { v4 as guid } from 'uuid';

function getCardPosition(index: number, length: number): CardInBuilder['position'] {
    if (length === 1) return 'End';
    if (index === 0) return 'Begin';
    if (index === length - 1) return 'End';
    return 'Middle';
}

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

export function useAddCardsBuilder() {
    const [cards, setCards] = useState<CardInBuilder[]>([{ id: guid(), term: '', definition: '', position: 'Begin' }]);

    const updateCard = useCallback((id: string, key: keyof CardInBuilder, value: string) => {
        setCards(prevCards => {
            let updatedCards = prevCards.map(card =>
                card.id === id ? { ...card, [key]: value } : card
            );

            const index = prevCards.findIndex(card => card.id === id);
            const isLastCard = index === prevCards.length - 1;

            const hasContent = value.trim() !== '';
            const canAddMore = prevCards.length < MAX_CARD_LENGTH;

            if (isLastCard && hasContent && canAddMore) {
                updatedCards.push({id: guid(), term: '', definition: '', position: 'End'});

                setTimeout(() => {
                    window.scrollBy({ top: 200, behavior: 'smooth' });
                }, 0);
            }

            return recalculatePositions(updatedCards);
        });
    }, []);

    const swapCards = useCallback(() => {
        setTimeout(() => {
            setCards(prevcards =>
                prevcards.map(card => ({ ...card, term: card.definition, definition: card.term }))
            );
        }, 100);
    }, []);

    const deleteCard = useCallback((idToDelete: string) => {
        setTimeout(() => {
            setCards(prev => {
                if (prev.length <= 1) return prev;

                const filtered = prev.filter(card => card.id !== idToDelete);
                return recalculatePositions(filtered);
            });
        }, 0);
    }, []);

    const addCard = useCallback(() => {
        setCards(prev => {
            return recalculatePositions([...prev, { id: guid(), term: '', definition: '', position: 'End' }]);
        });
        setTimeout(() => {
            window.scrollBy({ top: 200, behavior: 'smooth' });
        }, 0);
    }, []);

    const addCards = useCallback((cards: { term: string, definition: string }[]) => {
        setCards(prev => {
            return recalculatePositions([...prev.filter(card => card.term !== '' && card.definition !== ''), ...cards.map<CardInBuilder>(card => ({ id: guid(), ...card, position: 'End' }))]);
        });
        addCard();
    }, []);

    return { cards, updateCard, swapCards, deleteCard, addCard, addCards };
}