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
                sumbitAndNext(true, durationMs, finalMistakes);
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
            
            {/* Головний термін та його картинка */}
            <div className="mx-auto my-[4vh] mt-[9vh] flex w-[90%] min-h-[13vh] flex-col items-center justify-center gap-[2vh]">
                {card.termImageUrl && (
                    <img 
                        src={card.termImageUrl} 
                        alt="Term" 
                        className="max-h-[15vh] max-w-full rounded-[1.5vh] object-contain shadow-sm pointer-events-none select-none" 
                    />
                )}
                {card.term && (
                    <p className="text-text text-center text-[6vh] font-medium break-words">
                        {card.term}
                    </p>
                )}
            </div>

            {/* Сітка з варіантами відповідей */}
            <div className="grid w-[80%] grid-cols-2 gap-0">
                {optionCards.map((option, index) => {
                    const isWrong = wrongIndices.has(index);
                    const isChosenCorrect = correctIndex === index;

                    return (
                        <div
                            key={option.card.id}
                            onClick={() => handleOptionClick(index)}
                            className={`text-text mx-[0.5vw] my-[1vh] flex min-h-[14vh] max-h-[14vh] flex-col items-center justify-center gap-[1vh] cursor-pointer overflow-hidden
                                rounded-[1vh] border border-transparent shadow-default px-[1.35vw] py-[1.4vh]
                                text-[2.7vh] font-normal break-words text-center
                                ${isWrong ? 'opacity-30 animate-[chooseWordWrong_0.2s_ease-in-out]' : ''}
                                ${isChosenCorrect
                                    ? 'animate-[chooseWordCorrect_0.9s_ease-in-out] border-[0.4vh] border-[#32cd3294] bg-[#32cd325d] px-[1.1vw] py-[1vh]'
                                    : ''}`}
                        >
                            {option.card.definitionImageUrl && (
                                <img 
                                    src={option.card.definitionImageUrl} 
                                    alt="Definition" 
                                    className="max-h-[13vh] max-w-full rounded-[0.8vh] object-contain pointer-events-none select-none"
                                />
                            )}
                            {option.card.definition && (
                                <span className="line-clamp-2">
                                    {option.card.definition}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}