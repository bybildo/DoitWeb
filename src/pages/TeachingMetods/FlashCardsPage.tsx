import { TeachingMethodsType } from "@api/dtos";
import { useLearningManager } from "@hooks/useLearningManager"

export default function FlashCardsPage() {
    const {} = useLearningManager(TeachingMethodsType.FlashCards);

    return (
        <div>Flashcards Page</div>
    )
}