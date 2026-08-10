import { TeachingMethodsType } from '@api/dtos';
import { useLearningManager } from '@hooks/useLearningManager';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AudioButton from '@components/AudioButton';

const MATCH_LENGTH = 5;
const WRONG_ANIM_MS = 500;
const MATCHED_FADE_MS = 400;

type MatchItem = {
    cardId: number;
    text: string | null;
    imageUrl: string | null;
    audioUrl: string | null;
};

function shuffle<T>(arr: T[]): T[] {
    const result = [...arr];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

export default function MatchPairs() {
    const { card, optionCards, sumbitResult, nextCard } = useLearningManager(TeachingMethodsType.Matching, MATCH_LENGTH);
    const startTimeRef = useRef(Date.now());
    const mistakesRef = useRef<Record<number, number>>({});
    const timeRef = useRef<Record<number, number>>({}); // 👈 ДОДАНО: cardId -> мілісекунди

    const roundKey = useMemo(() => optionCards?.map(o => o.card.id).join('-') ?? '', [optionCards]);

    const [leftItems, setLeftItems] = useState<MatchItem[]>([]);
    const [rightItems, setRightItems] = useState<MatchItem[]>([]);

    const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
    const [selectedRight, setSelectedRight] = useState<number | null>(null);
    const [matchedIds, setMatchedIds] = useState<Set<number>>(new Set());
    const [wrongPair, setWrongPair] = useState<{ left: number; right: number } | null>(null);
    const [isChecking, setIsChecking] = useState(false);

    useEffect(() => {
        if (!optionCards || optionCards.length === 0) return;

        const uniqueCards = Array.from(
            new Map(optionCards.map(o => [o.card.id, o.card])).values()
        );

        const left: MatchItem[] = uniqueCards.map(c => ({
            cardId: c.id,
            text: c.term ?? null,
            imageUrl: c.termImageUrl ?? null,
            audioUrl: c.termAudioUrl ?? null,
        }));
        const right: MatchItem[] = uniqueCards.map(c => ({
            cardId: c.id,
            text: c.definition ?? null,
            imageUrl: c.definitionImageUrl ?? null,
            audioUrl: c.definitionAudioUrl ?? null,
        }));

        setLeftItems(shuffle(left));
        setRightItems(shuffle(right));
        setSelectedLeft(null);
        setSelectedRight(null);
        setMatchedIds(new Set());
        setWrongPair(null);
        setIsChecking(false);

        startTimeRef.current = Date.now();
        mistakesRef.current = {};
        timeRef.current = {}; // 👈 ДОДАНО: очищуємо накопичений час
    }, [roundKey, optionCards]);

    useEffect(() => {
        if (leftItems.length === 0) return;
        if (matchedIds.size === leftItems.length) {
            const timeout = setTimeout(() => {
                nextCard();
            }, 600);
            return () => clearTimeout(timeout);
        }
    }, [matchedIds, leftItems.length, nextCard]);

    const checkPair = useCallback((leftId: number, rightId: number) => {
        setIsChecking(true);
        const isCorrect = leftId === rightId;

        const now = Date.now();
        const elapsed = now - startTimeRef.current;

        timeRef.current[leftId] = (timeRef.current[leftId] || 0) + elapsed;

        startTimeRef.current = now;

        if (isCorrect) {
            const totalDurationMs = timeRef.current[leftId];
            const mistakesCount = mistakesRef.current[leftId] || 0;

            sumbitResult(true, totalDurationMs, mistakesCount, null, leftId);

            setTimeout(() => {
                setMatchedIds(prev => new Set(prev).add(leftId));
                setSelectedLeft(null);
                setSelectedRight(null);
                setIsChecking(false);
            }, MATCHED_FADE_MS);
        } else {
            mistakesRef.current[leftId] = (mistakesRef.current[leftId] || 0) + 1;

            setWrongPair({ left: leftId, right: rightId });
            setTimeout(() => {
                setWrongPair(null);
                setSelectedLeft(null);
                setSelectedRight(null);
                setIsChecking(false);
            }, WRONG_ANIM_MS);
        }
    }, [sumbitResult]);

    const handleSelectLeft = (cardId: number) => {
        if (isChecking || matchedIds.has(cardId)) return;

        if (selectedLeft === cardId) {
            setSelectedLeft(null);
            return;
        }

        setSelectedLeft(cardId);
        if (selectedRight !== null) {
            checkPair(cardId, selectedRight);
        }
    };

    const handleSelectRight = (cardId: number) => {
        if (isChecking || matchedIds.has(cardId)) return;

        if (selectedRight === cardId) {
            setSelectedRight(null);
            return;
        }

        setSelectedRight(cardId);
        if (selectedLeft !== null) {
            checkPair(selectedLeft, cardId);
        }
    };

    if (!card || leftItems.length === 0) return <div>Loading...</div>;

    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center gap-[3vh]">
            <div className="grid w-[75%] grid-cols-2 gap-x-[3vw] gap-y-[1.5vh]">
                {leftItems.map((leftItem, index) => {
                    const rightItem = rightItems[index];

                    return (
                        <React.Fragment key={index}>
                            <MatchCard
                                item={leftItem}
                                isSelected={selectedLeft === leftItem.cardId}
                                isMatched={matchedIds.has(leftItem.cardId)}
                                isWrong={wrongPair?.left === leftItem.cardId}
                                onClick={() => handleSelectLeft(leftItem.cardId)}
                            />

                            {rightItem && (
                                <MatchCard
                                    item={rightItem}
                                    isSelected={selectedRight === rightItem.cardId}
                                    isMatched={matchedIds.has(rightItem.cardId)}
                                    isWrong={wrongPair?.right === rightItem.cardId}
                                    onClick={() => handleSelectRight(rightItem.cardId)}
                                />
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
}

type MatchCardProps = {
    item: MatchItem;
    isSelected: boolean;
    isMatched: boolean;
    isWrong: boolean;
    onClick: () => void;
};

function MatchCard({ item, isSelected, isMatched, isWrong, onClick }: MatchCardProps) {
    return (
        <div
            onClick={onClick}
            className={`relative flex h-full min-h-[8vh] w-full items-center justify-center gap-[1vw] rounded-[1.2vh]
            border-[0.3vh] px-[4vw] py-[1.2vh] text-[2.2vh] font-medium text-center break-words
            shadow-default transition-all duration-200 text-text
            ${isMatched
                    ? "opacity-50 grayscale scale-95 pointer-events-none border-transparent"
                    : isWrong
                        ? "border-[rgba(255,99,99,0.85)] bg-[rgba(255,99,99,0.08)] animate-[matchWrong_0.4s_ease-in-out] cursor-pointer"
                        : isSelected
                            ? "border-accent bg-accent/8 scale-[1.02] cursor-pointer"
                            : "border-transparent bg-primary hover:border-hint/25 cursor-pointer"}`}>

            <div className="flex flex-col items-center justify-center gap-2">
                {item.imageUrl && (
                    <img
                        src={item.imageUrl}
                        alt=""
                        className="max-h-[6vh] max-w-[8vw] rounded-[0.8vh] object-contain pointer-events-none select-none"
                    />
                )}
                {item.text && <span className="line-clamp-2 select-none">{item.text}</span>}
            </div>

            {item.audioUrl && (
                <div className="absolute right-[1vw]">
                    <AudioButton src={item.audioUrl} />
                </div>
            )}

            {!item.text && !item.imageUrl && !item.audioUrl && (
                <span className="text-hint select-none">—</span>
            )}
        </div>
    );
}