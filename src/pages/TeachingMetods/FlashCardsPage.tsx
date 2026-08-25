import { TeachingMethodsType, type CardResponse } from "@api/dtos";
import AudioButton from "@components/AudioButton";
import { useTeachingMethodsBuild } from "@contexts/TeachingMethodsContext";
import { useLearningManager } from "@hooks/useLearningManager";
import { useEffect, useRef, useState } from "react";

const STACK_SIZE = 3;
const ANIM_MS = 300;

type ExitingCard = { card: CardResponse; rotation: number };

export default function FlashCardsPage() {
    const { cards, setIndex: setGlobalIndex } = useLearningManager(TeachingMethodsType.FlashCards);
    const { type } = useTeachingMethodsBuild();

    const [index, setIndex] = useState(0);
    const [rotations, setRotations] = useState<Record<CardResponse["id"], number>>({});
    const [isAnimating, setIsAnimating] = useState(false);
    const [exitingCard, setExitingCard] = useState<ExitingCard | null>(null);
    const [enteringCard, setEnteringCard] = useState<CardResponse | null>(null);
    const [leaving, setLeaving] = useState(false);
    const [arriving, setArriving] = useState(false);

    const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null);

    useEffect(() => () => clearTimeout(timeoutRef.current!), []);

    const getRotation = (id: CardResponse["id"]) => rotations[id] ?? 0;

    const flip = () => {
        if (!cards || isAnimating) return;
        const id = cards[index].id;
        setRotations((r) => ({ ...r, [id]: (r[id] ?? 0) + 180 }));
    };

    const next = () => {
        if (!cards || isAnimating || index >= cards.length - 1) return;

        setIsAnimating(true);
        setLeaving(false);
        setExitingCard({ card: cards[index], rotation: getRotation(cards[index].id) });
        setIndex(index + 1);

        requestAnimationFrame(() => requestAnimationFrame(() => setLeaving(true)));

        timeoutRef.current = setTimeout(() => {
            setExitingCard(null);
            setIsAnimating(false);
        }, ANIM_MS);
    };

    const prev = () => {
        if (!cards || isAnimating || index === 0) return;

        setIsAnimating(true);
        setArriving(false);
        setEnteringCard(cards[index - 1]);
        setIndex(index - 1);

        requestAnimationFrame(() => requestAnimationFrame(() => setArriving(true)));

        timeoutRef.current = setTimeout(() => {
            setEnteringCard(null);
            setIsAnimating(false);
        }, ANIM_MS);
    };

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.code === "ArrowRight") next();
            else if (e.code === "ArrowLeft") prev();
            else if (e.code === "Space") {
                e.preventDefault();
                flip();
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    });

    useEffect(() => {
        setGlobalIndex(index);
    }, [index]);

    useEffect(() => {
        setIndex(0);
        setRotations({});
        setIsAnimating(false);
        setExitingCard(null);
        setEnteringCard(null);
        setLeaving(false);
        setArriving(false);
    }, [type]);
    
    if (!cards?.length) return <div>Loading...</div>;

    const stack = cards.slice(index, index + STACK_SIZE);


    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="flex flex-col items-center gap-6">
                <div className="relative h-[450px] w-[700px]">
                    {stack.map((c, pos) => {
                        const isFront = pos === 0;
                        const hiddenUnderIncoming = isFront && !!enteringCard;

                        return (
                            <div
                                key={c.id}
                                onClick={isFront && !isAnimating ? flip : undefined}
                                className={`absolute inset-0 transition-transform duration-300 ease-out
                                    ${isFront ? "cursor-pointer [perspective:100vw]" : "pointer-events-none"}`}
                                style={{
                                    transform: `translateY(${pos * 14}px) scale(${1 - pos * 0.05})`,
                                    zIndex: STACK_SIZE - pos,
                                    opacity: hiddenUnderIncoming ? 0 : 1,
                                    transitionProperty: pos === 0 ? "transform" : "transform, opacity",
                                }}>
                                <CardFace card={c} rotation={getRotation(c.id)} />
                            </div>
                        );
                    })}

                    {exitingCard && (
                        <div
                            className={`absolute inset-0 z-20 transition-all duration-300 ease-in [perspective:100vw]
                                ${leaving ? "translate-x-[130%] rotate-12 opacity-0" : "translate-x-0 rotate-0 opacity-100"}`}>
                            <CardFace card={exitingCard.card} rotation={exitingCard.rotation} />
                        </div>
                    )}

                    {enteringCard && (
                        <div
                            className={`absolute inset-0 z-20 transition-all duration-300 ease-out [perspective:100vw]
                                ${arriving ? "translate-x-0 rotate-0 opacity-100" : "-translate-x-[130%] -rotate-12 opacity-0"}`}>
                            <CardFace card={enteringCard} rotation={getRotation(enteringCard.id)} />
                        </div>
                    )}
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={prev}
                        disabled={index === 0 || isAnimating}
                        className="rounded-lg bg-primary shadow-default px-5 py-2 text-accent disabled:opacity-10">
                        ←
                    </button>

                    <span className="text-white">
                        {index + 1} / {cards.length}
                    </span>

                    <button
                        onClick={next}
                        disabled={index === cards.length - 1 || isAnimating}
                        className="rounded-lg bg-primary shadow-default px-5 py-2 text-accent disabled:opacity-40">
                        →
                    </button>
                </div>
            </div>
        </div>
    );
}

type CardFaceProps = {
    card: CardResponse;
    rotation: number;
};

function CardFace({ card, rotation }: CardFaceProps) {
    return (
        <div
            className="relative h-full w-full transition-transform duration-300 [transform-style:preserve-3d]"
            style={{ transform: `rotateY(${rotation}deg)` }}>

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 rounded-3xl bg-primary p-8 text-center text-3xl text-text shadow-default [backface-visibility:hidden]">
                {card.termAudioUrl && (
                    <div className="absolute top-6 right-6 z-10">
                        <AudioButton src={card.termAudioUrl} />
                    </div>
                )}

                {card.termImageUrl && (
                    <img
                        src={card.termImageUrl}
                        alt="Term"
                        className="max-h-[60%] max-w-full rounded-2xl object-contain shadow-sm pointer-events-none select-none"
                    />
                )}
                {card.term && <span>{card.term}</span>}
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 rounded-3xl bg-primary p-8 text-center text-3xl text-text shadow-default [transform:rotateY(180deg)] [backface-visibility:hidden]">
                {card.definitionAudioUrl && (
                    <div className="absolute top-6 right-6 z-10">
                        <AudioButton src={card.definitionAudioUrl} />
                    </div>
                )}

                {card.definitionImageUrl && (
                    <img
                        src={card.definitionImageUrl}
                        alt="Definition"
                        className="max-h-[60%] max-w-full rounded-2xl object-contain shadow-sm pointer-events-none select-none"
                    />
                )}
                {card.definition && <span>{card.definition}</span>}
            </div>

        </div>
    );
}
