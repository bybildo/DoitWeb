import { useCallback, useState } from 'react';
import { MAX_CARD_LENGTH } from '@constants/length';
import type { CardInBuilder } from '@app-types/CardInBuilder';
import { v4 as guid } from 'uuid';

const recalculatePositions = (cards: CardInBuilder[]): CardInBuilder[] => {
    return cards.map((card, index) => {
        if (cards.length === 1) return { ...card, position: 'End' };
        if (index === 0) return { ...card, position: 'Begin' };
        if (index === cards.length - 1) return { ...card, position: 'End' };
        return { ...card, position: 'Middle' };
    });
};

export function useAddCardsBuiler() {
    const [cards, setCards] = useState<CardInBuilder[]>([{ id: guid(), term: '', definition: '', position: 'Begin' }]);

    const updateCard = useCallback((index: number, key: keyof CardInBuilder, value: string) => {
        setCards(prevcards => {
            let updatedcards = prevcards.map((card, i) =>
                i === index ? { ...card, [key]: value } : card
            );

            const isLastCard = index === prevcards.length - 1;
            const hasContent = value.trim() !== '';
            const canAddMore = prevcards.length < MAX_CARD_LENGTH;

            if (isLastCard && hasContent && canAddMore) {
                updatedcards.push({ id: guid(), term: '', definition: '', position: 'End' });

                setTimeout(() => {
                    window.scrollBy({ top: 200, behavior: 'smooth' });
                }, 0);
                return recalculatePositions(updatedcards);
            }

            return updatedcards;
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

    return { cards, updateCard, swapCards, deleteCard, addCard };
}