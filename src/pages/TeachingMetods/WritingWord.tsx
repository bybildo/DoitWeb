import { TeachingMethodsType } from '@api/dtos';
import { useLearningManager } from '@hooks/useLearningManager';
import { useEffect, useRef, useState, useCallback } from 'react';
import { IoIosBackspace } from 'react-icons/io';
import SpeakerIcon from '@components/icons/speaker';
import CardContentRenderer from '@components/CardContentRenderer';
import { t } from 'i18next';

const CORRECT_ANIM_MS = 1500;
const WRONG_ANIM_MS = 1500;
const BACKSPACE_REPEAT_MS = 150;
const PLACEHOLDER = 'ㅤ';

const stripMarkdown = (text: string) =>
    text
        .replace(/```[\s\S]*?```/g, (m) => m.replace(/```\w*\n?/g, '').trim())
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\$\$?([^$]+)\$\$?/g, '$1')
        .replace(/(\*\*|__|\*|_|~~)/g, '')
        .trim();

const normalize = (str = '') =>
    str
        .normalize('NFKC')
        .replace(/ㅤ/g, ' ')
        .replace(/\u00A0/g, ' ')
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase();

type Props = {
    type?: "default" | "audition";
}

export default function WritingWord({ type = "default" }: Props) {
    const { card, sumbitResult, nextCard } = useLearningManager({ methodType: type === "default" ? TeachingMethodsType.Writing : TeachingMethodsType.AuditionWriting });

    const containerRef = useRef<HTMLDivElement>(null);
    const backspaceIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const startTimeRef = useRef(Date.now());
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const [userText, setUserText] = useState('');
    const [symbols, setSymbols] = useState<string[]>([]);
    const [isCorrect, setIsCorrect] = useState(false);
    const [isWrong, setIsWrong] = useState(false);
    const [isLocked, setIsLocked] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);

    const isAudition = type === "audition";

    const playTermAudio = useCallback((src: string) => {
        if (audioRef.current) {
            audioRef.current.pause();
        }

        const audio = new Audio(src);
        audioRef.current = audio;

        audio.addEventListener('ended', () => setIsPlaying(false));
        audio.addEventListener('play', () => setIsPlaying(true));

        audio.play().catch(() => setIsPlaying(false));
    }, []);

    useEffect(() => {
        if (!card) return;

        if (!card.definition || card.definition.trim() === '') {
            nextCard();
            return;
        }

        if (isAudition && !card.termAudioUrl) {
            nextCard();
            return;
        }

        const cleanDefinition = stripMarkdown(card.definition ?? '');

        if (cleanDefinition === '') {
            nextCard();
            return;
        }

        containerRef.current?.focus();
        setIsCorrect(false);
        setIsWrong(false);
        setIsLocked(false);
        startTimeRef.current = Date.now();

        const uniqueSymbols = [...new Set(cleanDefinition.toUpperCase().replace(/\s+/g, ''))].sort();
        setSymbols(uniqueSymbols);
        setUserText(cleanDefinition.split(' ').map((word) => PLACEHOLDER.repeat(word.length)).join('  '));

        if (isAudition && card.termAudioUrl) {
            playTermAudio(card.termAudioUrl);
        }

        return () => {
            audioRef.current?.pause();
            audioRef.current = null;
        };
    }, [card?.id]);

    useEffect(() => {
        if (!card || isLocked || userText.length === 0 || userText.includes(PLACEHOLDER)) return;
        submitAnswer();
    }, [userText]);

    async function submitAnswer() {
        if (!card || isLocked) return;

        setIsLocked(true);
        const durationMs = Date.now() - startTimeRef.current;
        // локальна здогадка — лише для статистики, фінальний вердикт приходить від сервера
        const clientGuess = normalize(userText) === normalize(stripMarkdown(card.definition!));

        const isServerCorrect = await sumbitResult(clientGuess, durationMs, 0, userText);
        finishAnswer(isServerCorrect);
    }

    async function onSkip() {
        if (!card || isLocked) return;

        setIsLocked(true);
        const durationMs = Date.now() - startTimeRef.current;

        await sumbitResult(false, durationMs, 0, userText);
        finishAnswer(false);
    }

    function finishAnswer(correct: boolean) {
        if (!card) return;

        if (correct) {
            setUserText(correctUserText(userText, stripMarkdown(card.definition!)));
            setIsCorrect(true);
            setTimeout(nextCard, CORRECT_ANIM_MS);
        }
        else {
            setIsWrong(true);
            setTimeout(() => setUserText(stripMarkdown(card.definition!)), 20);
            setTimeout(nextCard, WRONG_ANIM_MS);
        }
    }

    function addSymbol(symbol: string) {
        setUserText((prev) => prev.replace(PLACEHOLDER, symbol));
    }

    function removeSymbol() {
        setUserText((prev) => {
            const chars = prev.split('');

            for (let i = chars.length - 1; i >= 0; i--) {
                if (chars[i] !== ' ' && chars[i] !== PLACEHOLDER) {
                    chars[i] = PLACEHOLDER;
                    break;
                }
            }

            return chars.join('');
        });
    }

    function handleKeyDown(event: React.KeyboardEvent) {
        if (isLocked) return;

        if (event.key === 'Enter') {
            event.preventDefault();
            addSymbol('\n');
            return;
        }

        if (event.key === ' ') {
            event.preventDefault();
            return;
        }

        if (event.key === 'Backspace') {
            removeSymbol();
            return;
        }

        if (event.key.length === 1) addSymbol(event.key);
    }

    function correctUserText(userText: string, correctText: string) {
        const user = [...userText];
        const correct = [...correctText];

        const result: string[] = [];

        const max = Math.max(user.length, correct.length);

        for (let i = 0; i < max; i++) {
            const u = user[i];
            const c = correct[i];

            if (u === undefined) {
                result.push(c);
                continue;
            }

            if (c === undefined) {
                continue;
            }

            if (u.toLowerCase() === c.toLowerCase()) {
                result.push(u);
            } else {
                result.push(c);
            }
        }

        return result.join('');
    }

    function handleBackspaceDown() {
        removeSymbol();
        backspaceIntervalRef.current = setInterval(removeSymbol, BACKSPACE_REPEAT_MS);
    }

    function handleBackspaceUp() {
        if (backspaceIntervalRef.current) clearInterval(backspaceIntervalRef.current);
        backspaceIntervalRef.current = null;
    }

    function handleReplayAudio(e: React.MouseEvent) {
        e.stopPropagation();
        if (card?.termAudioUrl) playTermAudio(card.termAudioUrl);
    }

    if (!card) return <div>Loading...</div>;

    return (
        <div
            ref={containerRef}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="relative flex h-full w-full flex-col items-center justify-center outline-none text-text select-none">

            <div className="mx-auto mt-[10vh] flex w-[90%] flex-col items-center justify-center gap-[2vh]">
                {isAudition ? (
                    <button
                        type="button"
                        onClick={handleReplayAudio}
                        className={`flex items-center justify-center w-[12vh] h-[12vh] rounded-full
                        transition-all duration-200 cursor-pointer
                        ${isPlaying
                                ? "bg-accent/15 text-accent scale-105"
                                : "bg-accent/8 text-accent hover:bg-accent/12 hover:scale-105"}`}
                    >
                        <SpeakerIcon className={`w-[5vh] h-[5vh] ${isPlaying ? "animate-pulse" : ""}`} />
                    </button>
                ) : (
                    <>
                        {card.termImageUrl && (
                            <img
                                src={card.termImageUrl}
                                alt="Term"
                                className="max-h-[12vh] max-w-full rounded-[1.5vh] object-contain shadow-sm pointer-events-none"
                            />
                        )}
                        {card.term && (
                            <div className="w-full min-w-0">
                                <CardContentRenderer
                                    text={card.term}
                                    className="text-center text-[6vh]! font-medium leading-normal! text-text select-text"
                                />
                            </div>
                        )}
                    </>
                )}
            </div>

            <div className="mb-[8vh] flex min-h-[25vh] w-full flex-col items-center justify-center break-words mt-[5vh]">
                <p
                    className={`max-w-full text-center text-[7vh] leading-[7.5vh] whitespace-pre-wrap
                        ${isWrong ? 'animate-compile-word-wrong text-[rgba(255,99,99,0.85)]' : ''}`}>
                    {userText.split('').map((char, i) => (
                        <span
                            key={i}
                            style={{
                                opacity: char === PLACEHOLDER ? 0.6 : 1,
                                fontSize: char === PLACEHOLDER ? '7vh' : '5vh',
                                animationDelay: `${i * (0.3 / userText.length)}s`,
                            }}
                            className={isCorrect ? 'inline-block animate-compile-word-correct text-[rgba(99,255,138,0.85)]' : ''}>
                            {char === PLACEHOLDER ? '_' : char}
                        </span>
                    ))}
                </p>

                <p
                    onClick={onSkip}
                    className="mt-[1.5vh] max-h-[3vh] cursor-pointer overflow-hidden text-[2vh] opacity-60
                        transition-opacity duration-100 ease-in-out hover:opacity-90 active:scale-95">
                    {t('TeachingMethod.Process.dontKnow')}
                </p>
            </div>

            <div className="relative mb-[7vh] flex max-w-[90%] flex-wrap justify-center gap-y-[2vh] gap-x-[0.7vw]">
                <div className="w-[2.3vw]" />
                {symbols.map((symbol, i) => (
                    <p
                        key={i}
                        onClick={() => addSymbol(symbol.toLowerCase())}
                        className="flex h-[7.6vh] min-w-[2.3vw] cursor-pointer items-center justify-center rounded-[0.7vh]
                            shadow-default p-[1.7vh] text-[2.8vh] shadow-[0_0.5vh_0.8vh_rgba(0,0,0,0.2)]
                            transition-transform duration-100 hover:-translate-y-[0.2vh]">
                        {symbol}
                    </p>
                ))}
                <IoIosBackspace
                    onMouseDown={handleBackspaceDown}
                    onMouseUp={handleBackspaceUp}
                    onMouseLeave={handleBackspaceUp}
                    className="h-[7.6vh] w-[2.3vw] cursor-pointer rounded-[0.7vh] p-[1.7vh_0.5vw]
                        transition-transform duration-100 hover:-translate-y-[0.2vh]"
                />
            </div>
        </div>
    );
}