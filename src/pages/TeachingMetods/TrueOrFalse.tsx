import { TeachingMethodsType } from '@api/dtos';
import { useLearningManager } from '@hooks/useLearningManager';
import { useEffect, useRef, useState } from 'react';
import AudioButton from '@components/AudioButton';
import { useTranslation } from 'react-i18next';
import CardContentRenderer from '@components/CardContentRenderer';

const ANIMATION_MS = 800;

type RoundData = {
    card: any;
    definition: any;
    isTrue: boolean;
};

export default function TrueOrFalse() {
    const { t } = useTranslation();
    const { card, optionCards, sumbitAndNext } = useLearningManager({ methodType: TeachingMethodsType.TrueOrFalse, optionsLength: 2 });

    const startTimeRef = useRef(Date.now());

    const [roundData, setRoundData] = useState<RoundData | null>(null);
    const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>('idle');

    useEffect(() => {
        if (!card || !optionCards || optionCards.length === 0) return;

        const isOptionsReadyForCard = optionCards.some(o => o.card.id === card.id);
        if (!isOptionsReadyForCard) return;

        const shouldBeTrue = Math.random() > 0.5;
        let selectedDef;
        let isActuallyTrue;

        if (shouldBeTrue) {
            selectedDef = card;
            isActuallyTrue = true;
        } else {
            const wrongCards = optionCards.filter(o => o.card.id !== card.id);
            if (wrongCards.length > 0) {
                selectedDef = wrongCards[0].card;
                isActuallyTrue = false;
            } else {
                selectedDef = card;
                isActuallyTrue = true;
            }
        }

        setRoundData({ card: card, definition: selectedDef, isTrue: isActuallyTrue });
        setStatus('idle');
        startTimeRef.current = Date.now();
    }, [card, optionCards]);

    const handleAnswer = (userGuess: boolean) => {
        if (status !== 'idle' || !roundData) return;

        const isCorrect = userGuess === roundData.isTrue;
        const durationMs = Date.now() - startTimeRef.current;

        setStatus(isCorrect ? 'correct' : 'wrong');

        setTimeout(() => {
            sumbitAndNext(isCorrect, durationMs);
        }, ANIMATION_MS);
    };

    if (!roundData) return <div>Loading...</div>;

    const { card: displayCard, definition: displayDef } = roundData;

    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center gap-[4vh]">
            <div
                className={`relative flex w-[60%] max-w-[600px] flex-col items-center justify-center gap-[2vh] 
                rounded-[2vh] border-[0.4vh] bg-primary px-[4vw] py-[4vh] text-center transition-all duration-300 ease-out
                ${status === 'wrong' ? 'scale-[0.98] border-red-500 shadow-[0_0_40px_rgba(239,68,68,0.25)] opacity-60' : ''}
                ${status === 'correct' ? 'scale-[1.02] border-green-500 shadow-[0_0_40px_rgba(34,197,94,0.25)]' : ''}
                ${status === 'idle' ? 'scale-100 border-transparent shadow-default' : ''}`}>

                <div className={`absolute inset-0 rounded-[1.6vh] pointer-events-none transition-colors duration-300
                    ${status === 'wrong' ? 'bg-red-500/10' : 'bg-transparent'}
                    ${status === 'correct' ? 'bg-green-500/10' : 'bg-transparent'}`} />

                <div className="z-10 flex w-full min-w-0 flex-col items-center gap-[1vh]">
                    <span className="text-[1.8vh] uppercase tracking-wider text-hint">
                        {t("TeachingMethod.TrueOrFalse.term")}
                    </span>
                    {displayCard.termImageUrl && (
                        <img src={displayCard.termImageUrl} alt="" className="max-h-[12vh] rounded-[1vh] object-contain" />
                    )}
                    {displayCard.term && (
                        <div className="w-full min-w-0">
                            <CardContentRenderer
                                text={displayCard.term}
                                className="text-[3.5vh]! font-bold text-text leading-normal! text-center"
                            />
                        </div>
                    )}

                    {displayCard.termAudioUrl && (
                        <AudioButton key={`term-audio-${displayCard.id}`} src={displayCard.termAudioUrl} />
                    )}
                </div>

                <div className="z-10 my-[1vh] h-[2px] w-3/4 rounded-full bg-hint/20"></div>

                <div className="z-10 flex w-full min-w-0 flex-col items-center gap-[1vh]">
                    <span className="text-[1.8vh] uppercase tracking-wider text-hint">
                        {t("TeachingMethod.TrueOrFalse.definition")}
                    </span>
                    {displayDef.definitionImageUrl && (
                        <img src={displayDef.definitionImageUrl} alt="" className="max-h-[12vh] rounded-[1vh] object-contain" />
                    )}
                    {displayDef.definition && (
                        <div className="w-full min-w-0">
                            <CardContentRenderer
                                text={displayDef.definition}
                                className="text-[2.5vh]! font-medium text-text leading-normal! text-center"
                            />
                        </div>
                    )}

                    {displayDef.definitionAudioUrl && (
                        <AudioButton key={`def-audio-${displayDef.id}`} src={displayDef.definitionAudioUrl} />
                    )}
                </div>
            </div>

            <div className="flex w-[30%] max-w-[600px] gap-[2vw]">
                <button
                    onClick={() => handleAnswer(true)}
                    disabled={status !== 'idle'}
                    className="flex-1 rounded-[1.5vh] bg-green-500/10 border-2 border-green-500 py-[1.5vh] text-[2vh] font-bold text-green-600 shadow-sm transition-all duration-200 hover:scale-[1.03] hover:bg-green-500/20 hover:shadow-[0_0_15px_rgba(34,197,94,0.3)] active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
                >
                    {t("TeachingMethod.TrueOrFalse.true")}
                </button>
                <button
                    onClick={() => handleAnswer(false)}
                    disabled={status !== 'idle'}
                    className="flex-1 rounded-[1.5vh] bg-red-500/10 border-2 border-red-500 py-[1.5vh] text-[2vh] font-bold text-red-600 shadow-sm transition-all duration-200 hover:scale-[1.03] hover:bg-red-500/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)] active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
                >
                    {t("TeachingMethod.TrueOrFalse.false")}
                </button>
            </div>

        </div>
    );
}