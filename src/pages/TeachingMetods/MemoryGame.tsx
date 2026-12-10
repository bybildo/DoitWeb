    import { TeachingMethodsType } from '@api/dtos';
    import { useLearningManager } from '@hooks/useLearningManager';
    import React, { useEffect, useState } from 'react';
    import AudioButton from '@components/AudioButton';
    import { useTranslation } from 'react-i18next';
    import { useTeachingMethodsBuild } from '@contexts/TeachingMethodsContext';
    import CardContentRenderer from '@components/CardContentRenderer';

    const PAIRS_COUNT = 8;
    const FLIP_DELAY_MS = 1000;
    const HINT_DELAY_MS = 30000;

    type Tile = {
        uniqueId: string;
        cardId: number;
        type: 'term' | 'definition';
        text: string | null;
        imageUrl: string | null;
        audioUrl: string | null;
        isFlipped: boolean;
        isMatched: boolean;
    };

    function shuffle<T>(arr: T[]): T[] {
        const result = [...arr];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    export default function MemoryGame() {
        const { t } = useTranslation();
        const { optionCards, nextCard } = useLearningManager({ methodType: TeachingMethodsType.Memory ?? 'Memory', optionsLength: PAIRS_COUNT });

        const { setIsChangeSideAllowed } = useTeachingMethodsBuild();
        setIsChangeSideAllowed(false);

        const [tiles, setTiles] = useState<Tile[]>([]);
        const [flippedIndices, setFlippedIndices] = useState<number[]>([]);

        const [isLocked, setIsLocked] = useState(false);
        const [isShowingAll, setIsShowingAll] = useState(false);
        const [peekTimeLeft, setPeekTimeLeft] = useState(2);

        useEffect(() => {
            if (!optionCards || optionCards.length === 0) return;

            const uniqueCards = Array.from(
                new Map(optionCards.map(o => [o.card.id, o.card])).values()
            ).slice(0, PAIRS_COUNT);

            const generatedTiles: Tile[] = [];

            uniqueCards.forEach(c => {
                generatedTiles.push({
                    uniqueId: `term-${c.id}`,
                    cardId: c.id,
                    type: 'term',
                    text: c.term ?? null,
                    imageUrl: c.termImageUrl ?? null,
                    audioUrl: c.termAudioUrl ?? null,
                    isFlipped: false,
                    isMatched: false,
                });
                generatedTiles.push({
                    uniqueId: `def-${c.id}`,
                    cardId: c.id,
                    type: 'definition',
                    text: c.definition ?? null,
                    imageUrl: c.definitionImageUrl ?? null,
                    audioUrl: c.definitionAudioUrl ?? null,
                    isFlipped: false,
                    isMatched: false,
                });
            });

            setTiles(shuffle(generatedTiles));
            setFlippedIndices([]);

            setIsLocked(true);
            setIsShowingAll(true);
            setPeekTimeLeft(HINT_DELAY_MS / 1000);
        }, [optionCards]);

        useEffect(() => {
            if (!isShowingAll) return;

            const timerId = setInterval(() => {
                setPeekTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(timerId);
                        setIsShowingAll(false);
                        setIsLocked(false);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(timerId);
        }, [isShowingAll]);

        useEffect(() => {
            if (tiles.length > 0 && tiles.every(t => t.isMatched)) {
                const timer = setTimeout(() => {
                    if (nextCard) nextCard();
                }, 1500);
                return () => clearTimeout(timer);
            }
        }, [tiles, nextCard]);

        const handleTileClick = (index: number) => {
            if (isLocked || tiles[index].isFlipped || tiles[index].isMatched || isShowingAll) return;

            const newTiles = [...tiles];
            newTiles[index].isFlipped = true;
            setTiles(newTiles);

            const newFlippedIndices = [...flippedIndices, index];
            setFlippedIndices(newFlippedIndices);

            if (newFlippedIndices.length === 2) {
                setIsLocked(true);
                const [firstIndex, secondIndex] = newFlippedIndices;

                if (newTiles[firstIndex].cardId === newTiles[secondIndex].cardId) {
                    setTimeout(() => {
                        const matchedTiles = [...newTiles];
                        matchedTiles[firstIndex].isMatched = true;
                        matchedTiles[secondIndex].isMatched = true;
                        setTiles(matchedTiles);

                        setFlippedIndices([]);
                        setIsLocked(false);
                    }, 400);
                } else {
                    setTimeout(() => {
                        const resetTiles = [...newTiles];
                        resetTiles[firstIndex].isFlipped = false;
                        resetTiles[secondIndex].isFlipped = false;
                        setTiles(resetTiles);

                        setFlippedIndices([]);
                        setIsLocked(false);
                    }, FLIP_DELAY_MS);
                }
            }
        };

        if (tiles.length === 0) return <div>Loading...</div>;

        return (
            <div className="flex min-h-screen w-full flex-col items-center justify-center gap-[1vh] py-[5vh]">
                <p className="text-[3.5vh] font-bold text-text uppercase tracking-widest">
                    {t("TeachingMethod.Memory.findPairs")}
                </p>

                <div className="flex h-[5vh] items-center justify-center mb-[2vh]">
                    {isShowingAll && (
                        <div className="flex items-center gap-[1vw]">
                            <p className="text-[2.2vh] font-bold text-text">
                                {peekTimeLeft}s
                            </p>
                            <button
                                onClick={() => setPeekTimeLeft(0)}
                                className="flex items-center justify-center rounded-[0.8vh] bg-accent/10 text-accent border-[0.2vh] border-accent/20 px-[0.5vw] py-[0.5vh] text-[1.8vh] font-bold hover:bg-accent/20 active:scale-95 transition-all"
                            > {t("TeachingMethod.Memory.startNow")}
                            </button>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-4 gap-[1.5vh] w-[90%] max-w-[800px] aspect-square">
                    {tiles.map((tile, index) => (
                        <MemoryTile
                            key={tile.uniqueId}
                            tile={tile}
                            isRevealed={tile.isFlipped || tile.isMatched || isShowingAll}
                            onClick={() => handleTileClick(index)}
                        />
                    ))}
                </div>
            </div>
        );
    }

    function MemoryTile({ tile, isRevealed, onClick }: { tile: Tile; isRevealed: boolean; onClick: () => void }) {
        return (
            <div
                className={`relative w-full h-full cursor-pointer [perspective:1000px] 
                ${tile.isMatched ? 'pointer-events-none z-10' : ''}`}
                onClick={onClick}
            >
                <div
                    className={`relative w-full h-full rounded-[1.5vh] shadow-default transition-all duration-500 [transform-style:preserve-3d]
                    ${isRevealed ? '[transform:rotateY(180deg)]' : 'hover:scale-[1.05] hover:shadow-lg'}
                    ${tile.isMatched ? 'scale-[1.05] !shadow-[0_0_30px_rgba(34,197,94,0.4)]' : ''}`}
                >
                    <div className="absolute inset-0 flex items-center justify-center rounded-[1.5vh] bg-accent/10 border-[0.3vh] border-accent/30 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]">
                        <span className="text-[4vh] font-bold text-accent/40">?</span>
                    </div>

                    <div className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[1.5vh] p-[1vh] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)] transition-colors duration-300 border-[0.3vh]
                        ${tile.isMatched ? 'bg-green-500/20 border-green-500' : 'bg-primary border-hint/20'}`}>

                        {tile.imageUrl && (
                            <img src={tile.imageUrl} alt="" className="max-h-[60%] max-w-[90%] rounded-[0.8vh] object-contain" />
                        )}

                        {tile.text && (
                            <div className={`w-full min-w-0 ${tile.text.length > 20 ? 'line-clamp-4' : 'line-clamp-3'}`}>
                                <CardContentRenderer
                                    text={tile.text}    
                                    className={`text-center font-semibold text-text leading-tight! ${tile.text.length > 20 ? 'text-[1.5vh]!' : 'text-[2vh]!'}`}
                                />
                            </div>
                        )}

                        {tile.audioUrl && !tile.text && !tile.imageUrl && (
                            <AudioButton src={tile.audioUrl} />
                        )}
                    </div>
                </div>
            </div>
        );
    }