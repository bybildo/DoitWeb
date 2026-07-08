import { TeachingMethodsType } from "@api/dtos";
import { useLearningManager } from "@hooks/useLearningManager"
import { useEffect } from "react";

export default function FlashCardsPage() {
    const { cards } = useLearningManager(TeachingMethodsType.FlashCards);

    useEffect(() => {
        if (cards && cards.length > 0)
            console.log(cards);
    }, [cards]);

    return (
        <div>Flashcards Page</div>
    )
}