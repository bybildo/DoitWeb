import { TeachingMethodsType } from '@api/dtos';
import { useLearningManager } from '@hooks/useLearningManager';
import { useEffect, useRef, useState } from 'react';

const OPTIONS_LENGTH = 6;
const WRONG_ANIM_MS = 200;
const CORRECT_ANIM_MS = 900;

export default function ChooseWord() {
    const { card, optionCards, sumbitAndNext } = useLearningManager(TeachingMethodsType.Choosing, OPTIONS_LENGTH);

    const startTimeRef = useRef(Date.now());

    const [wrongIndices, setWrongIndices] = useState<Set<number>>(new Set());
    const [correctIndex, setCorrectIndex] = useState<number | null>(null);
    const [isLocked, setIsLocked] = useState(false);
    const [mistakesCount, setMistakesCount] = useState(0);

    useEffect(() => {
        if (!card) return;

        setWrongIndices(new Set());
        setCorrectIndex(null);
        setIsLocked(false);
        setMistakesCount(0);
        startTimeRef.current = Date.now();
    }, [card?.id]);

    function handleOptionClick(index: number) {
        if (!card || isLocked || wrongIndices.has(index)) return;

        const option = optionCards[index];
        if (!option) return;

        if (option.isCorrect) {
            setIsLocked(true);
            setCorrectIndex(index);

            const durationMs = Date.now() - startTimeRef.current;
            const finalMistakes = mistakesCount;

            setTimeout(() => {
                sumbitAndNext(card, true, durationMs, finalMistakes, option.card.definition);
            }, CORRECT_ANIM_MS);
        } else {
            setWrongIndices((prev) => new Set(prev).add(index));
            setMistakesCount((m) => m + 1);
            setIsLocked(true);
            setTimeout(() => setIsLocked(false), WRONG_ANIM_MS);
        }
    }

    if (!card) return <div>Loading...</div>;

    return (
        <div className="flex h-full w-full flex-col items-center justify-center">
            <p className="text-text mx-auto my-[4vh] mt-[9vh] block w-[90%] min-h-[13vh] text-center text-[6vh] font-medium break-words">
                {card.term}
            </p>

            <div className="grid w-[80%] grid-cols-2 gap-0">
                {optionCards.map((option, index) => {
                    const isWrong = wrongIndices.has(index);
                    const isChosenCorrect = correctIndex === index;

                    return (
                        <p
                            key={option.card.id}
                            onClick={() => handleOptionClick(index)}
                            className={`text-text mx-[0.5vw] my-[1vh] block min-h-[14vh] max-h-[14vh] cursor-pointer overflow-hidden
                                rounded-[1vh] border border-transparent shadow-default px-[1.35vw] py-[1.4vh]
                                text-[2.7vh] font-normal break-words
                                ${isWrong ? 'opacity-30 animate-[chooseWordWrong_0.2s_ease-in-out]' : ''}
                                ${isChosenCorrect
                                    ? 'animate-[chooseWordCorrect_0.9s_ease-in-out] border-[0.4vh] border-[#32cd3294] bg-[#32cd325d] px-[1.1vw] py-[1vh]'
                                    : ''}`}>
                            {option.card.definition}
                        </p>
                    );
                })}
            </div>
        </div>
    );
}