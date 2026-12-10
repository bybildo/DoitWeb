import { TeachingMethodsType, type CardResponse } from "@api/dtos";
import AudioButton from "@components/AudioButton";
import CardContentRenderer from "@components/CardContentRenderer";
import { useLearningManager } from "@hooks/useLearningManager";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const STACK_SIZE = 3;
const ANIM_MS = 300;

type ExitDirection = "left" | "right";
type ExitingCard = { card: CardResponse; rotation: number; direction: ExitDirection };

export default function FlashCardsPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { cards, setIndex: setGlobalIndex, type, setProgress, isFsrsMode } = useLearningManager({ methodType: TeachingMethodsType.FlashCards });

    const [index, setIndex] = useState(0);
    const [rotations, setRotations] = useState<Record<CardResponse["id"], number>>({});
    const [isAnimating, setIsAnimating] = useState(false);
    const [exitingCard, setExitingCard] = useState<ExitingCard | null>(null);
    const [enteringCard, setEnteringCard] = useState<CardResponse | null>(null);
    const [leaving, setLeaving] = useState(false);
    const [arriving, setArriving] = useState(false);

    const [isTrackingMode, setIsTrackingMode] = useState(false);
    const [queue, setQueue] = useState<CardResponse[]>([]);
    const [knownCount, setKnownCount] = useState(0);
    const trackingInitializedRef = useRef(false);

    const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null);

    useEffect(() => () => clearTimeout(timeoutRef.current!), []);

    useEffect(() => {
        if (isTrackingMode && cards && !trackingInitializedRef.current) {
            setQueue([...cards]);
            setKnownCount(0);
            trackingInitializedRef.current = true;
        }
    }, [isTrackingMode, cards]);

    const getRotation = (id: CardResponse["id"]) => rotations[id] ?? 0;

    const flip = () => {
        const activeCards = isTrackingMode ? queue : cards;
        if (!activeCards?.length || isAnimating) return;
        const id = activeCards[0].id;
        setRotations((r) => ({ ...r, [id]: (r[id] ?? 0) + 180 }));
    };

    const next = () => {
        if (!cards || isAnimating) return;
        if (index >= cards.length - 1) setGlobalIndex(cards.length);

        setIsAnimating(true);
        setLeaving(false);
        setExitingCard({ card: cards[index], rotation: getRotation(cards[index].id), direction: "right" });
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

    const handleKnow = () => {
        if (!queue.length || isAnimating) return;

        const [current, ...rest] = queue;

        setIsAnimating(true);
        setLeaving(false);
        setExitingCard({ card: current, rotation: getRotation(current.id), direction: "right" });
        setQueue(rest);
        setKnownCount((c) => c + 1);

        requestAnimationFrame(() => requestAnimationFrame(() => setLeaving(true)));

        timeoutRef.current = setTimeout(() => {
            setExitingCard(null);
            setIsAnimating(false);
        }, ANIM_MS);
    };

    const handleDontKnow = () => {
        if (!queue.length || isAnimating) return;

        const [current, ...rest] = queue;

        setIsAnimating(true);
        setLeaving(false);
        setExitingCard({ card: current, rotation: getRotation(current.id), direction: "left" });
        setQueue([...rest, current]);
        setRotations((r) => ({ ...r, [current.id]: 0 }));

        requestAnimationFrame(() => requestAnimationFrame(() => setLeaving(true)));

        timeoutRef.current = setTimeout(() => {
            setExitingCard(null);
            setIsAnimating(false);
        }, ANIM_MS);
    };

    const handleToggleTracking = () => {
        setIsTrackingMode((v) => !v);
        setIsAnimating(false);
        setExitingCard(null);
        setEnteringCard(null);
    };

    const handleFinishTracking = () => {
        navigate(-1);
    };

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.code === "Space") {
                e.preventDefault();
                flip();
                return;
            }

            if (isTrackingMode) return;

            if (e.code === "ArrowRight") next();
            else if (e.code === "ArrowLeft") prev();
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    });

    useEffect(() => {
        if (!isTrackingMode) {
            setGlobalIndex(index);
            setProgress(-1);
        }
        else setProgress(trackingProgress);
        setRotations({});
    }, [index, isTrackingMode]);

    useEffect(() => {
        setIndex(0);
        setRotations({});
        setIsAnimating(false);
        setExitingCard(null);
        setEnteringCard(null);
        setLeaving(false);
        setArriving(false);
        setIsTrackingMode(false);
        setQueue([]);
        setKnownCount(0);
        trackingInitializedRef.current = false;
    }, [type]);

    const isTrackingDone = isTrackingMode && queue.length === 0;
    const trackingProgress = cards
        ? cards.length > 0
            ? Math.round((knownCount / cards.length) * 100)
            : 0
        : 0;

    useEffect(() => {
        if (!isTrackingMode) return;
        setProgress(trackingProgress);
    }, [trackingProgress]);

    if (!cards?.length) return <div>Loading...</div>;

    const stack = isTrackingMode
        ? queue.slice(0, STACK_SIZE)
        : cards.slice(index, index + STACK_SIZE);

    return (
        <div className="relative flex min-h-screen items-center justify-center">
            <div className="flex flex-col items-center gap-6">
                <div className="relative h-[450px] w-[700px]">
                    {isTrackingDone ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4
                        rounded-3xl bg-primary shadow-default text-center">
                            <span className="text-3xl font-semibold text-text">{t("TeachingMethod.FlashCards.Tracking.AllDoneTitle")}</span>
                            <span className="text-hint">{t("TeachingMethod.FlashCards.Tracking.AllDoneSubtitle", { count: knownCount })}</span>

                            <button
                                onClick={handleFinishTracking}
                                className="mt-2 rounded-lg bg-accent px-8 py-2 font-semibold text-white
                                hover:bg-accent/90 transition-colors">
                                {t("TeachingMethod.FlashCards.Done")}
                            </button>
                        </div>
                    ) : (
                        <>
                            {stack.map((c, pos) => {
                                const isFront = pos === 0;
                                const hiddenUnderIncoming = isFront && !!enteringCard;

                                return (
                                    <div
                                        key={isTrackingMode ? c.id : `${c.id}-${index + pos}`}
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
                                        ${leaving
                                            ? exitingCard.direction === "left"
                                                ? "-translate-x-[130%] -rotate-12 opacity-0"
                                                : "translate-x-[130%] rotate-12 opacity-0"
                                            : "translate-x-0 rotate-0 opacity-100"}`}>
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
                        </>
                    )}
                </div>

                {!isTrackingMode ? (
                    <div className="flex items-center gap-20">
                        <button
                            onClick={prev}
                            disabled={index === 0}
                            className="rounded-lg bg-primary shadow-default px-5 py-2 text-accent disabled:opacity-10">
                            ←
                        </button>

                        <button
                            onClick={next}
                            className="rounded-lg bg-primary shadow-default px-5 py-2 text-accent disabled:opacity-40">
                            {index === cards.length - 1 ? t("TeachingMethod.FlashCards.Done") : "→"}
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center gap-20">
                        <button
                            onClick={handleDontKnow}
                            disabled={isTrackingDone || isAnimating}
                            className="rounded-lg bg-primary shadow-default px-6 py-2 font-semibold text-red-500
                            disabled:opacity-30 hover:bg-red-50 transition-colors">
                            ✕ {t("TeachingMethod.FlashCards.Tracking.DontKnow")}
                        </button>

                        <button
                            onClick={handleKnow}
                            disabled={isTrackingDone || isAnimating}
                            className="rounded-lg bg-primary shadow-default px-6 py-2 font-semibold text-green-600
                            disabled:opacity-30 hover:bg-green-50 transition-colors">
                            ✓ {t("TeachingMethod.FlashCards.Tracking.Know")}
                        </button>
                    </div>
                )}
            </div>

            {!isFsrsMode && (
                <div className="absolute bottom-6 left-6 flex items-center gap-3">
                    <span className="text-sm text-text select-none">
                        {t("TeachingMethod.FlashCards.Tracking.ToggleLabel")}
                    </span>
                    <button
                        type="button"
                        onClick={handleToggleTracking}
                        className={`relative flex h-7 w-12 items-center rounded-full transition-colors duration-200
                    ${isTrackingMode ? "bg-accent" : "bg-hint/30"}`}
                    >
                        <span
                            className={`absolute h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200
                        ${isTrackingMode ? "translate-x-6" : "translate-x-1"}`}
                        />
                    </button>
                </div>
            )}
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
                {card.term && (
                    <div className="w-full min-w-0 overflow-y-auto max-h-full">
                        <CardContentRenderer
                            text={card.term}
                            className="text-3xl! leading-normal! text-center text-text"
                        />
                    </div>
                )}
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
                {card.definition && (
                    <div className="w-full min-w-0 overflow-y-auto max-h-full">
                        <CardContentRenderer
                            text={card.definition}
                            className="text-3xl! leading-normal! text-center text-text"
                        />
                    </div>
                )}
            </div>

        </div>
    );
}