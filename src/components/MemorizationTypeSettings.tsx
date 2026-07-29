import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LearningMemorizationType } from "@api/dtos";
import type { UpdateLearningMemorizationRequest } from "@api/dtos";
import Spinner from "@components/ui/Spinner";
import { useMemorizationTypeUpdate } from "@hooks/LessonsQueryHooks";
import BoltIcon from "./icons/bolt";
import ScaleIcon from "./icons/scale";
import CardsIcon from "./icons/cards";
import CheckIcon from "./icons/check";

type OptionConfig = {
    type: LearningMemorizationType;
    Icon: React.ComponentType<{ className?: string }>;
    titleKey: string;
    descriptionKey: string;
};

const OPTIONS: OptionConfig[] = [
    {
        type: LearningMemorizationType.Quick,
        Icon: BoltIcon,
        titleKey: "Memorization.Quick.Title",
        descriptionKey: "Memorization.Quick.Description",
    },
    {
        type: LearningMemorizationType.Standard,
        Icon: ScaleIcon,
        titleKey: "Memorization.Standard.Title",
        descriptionKey: "Memorization.Standard.Description",
    },
    {
        type: LearningMemorizationType.Deep,
        Icon: CardsIcon,
        titleKey: "Memorization.Deep.Title",
        descriptionKey: "Memorization.Deep.Description",
    },
];

type SaveStatus = "idle" | "saving" | "saved" | "error";

type Props = {
    lessonId: string;
    currentType: LearningMemorizationType;
    onClose: () => void;
};

export default function MemorizationTypeSettings({ lessonId, currentType, onClose }: Props) {
    const { t } = useTranslation();
    const [selected, setSelected] = useState<LearningMemorizationType>(currentType);
    const [status, setStatus] = useState<SaveStatus>("idle");
    const containerRef = useRef<HTMLDivElement>(null);
    const { mutateAsync: updateLearningMemorizationType } = useMemorizationTypeUpdate(lessonId);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [onClose]);

    const handleSelect = async (type: LearningMemorizationType) => {
        if (type === selected || status === "saving") return;

        const previous = selected;
        setSelected(type);
        setStatus("saving");

        try {
            const request: UpdateLearningMemorizationRequest = {
                lessonId,
                memorizationType: type,
            };
            await updateLearningMemorizationType(request);
            setStatus("saved");
            setTimeout(() => setStatus((s) => (s === "saved" ? "idle" : s)), 1800);
        } catch {
            setSelected(previous);
            setStatus("error");
            setTimeout(() => setStatus((s) => (s === "error" ? "idle" : s)), 2500);
        }
    };

    return (
        <div
            ref={containerRef}
            className="absolute right-0 top-[calc(100%+0.8cqw)] z-50 w-[60cqw]
            bg-white rounded-large shadow-default border border-hint/10 p-lessonCS-medium
            flex flex-col gap-lessonG-regular"
        >
            <div className="flex items-center justify-between gap-lessonG-regular">
                <p className="select-none font-semibold text-lesson-default text-text">
                    {t("Memorization.Title")}
                </p>

                <div className="flex items-center gap-[0.5cqw] h-[1.6cqw]">
                    {status === "saving" && (
                        <>
                            <Spinner className="w-[1.2cqw] h-[1.2cqw] text-accent" />
                            <p className="select-none text-lesson-small text-hint">
                                {t("Memorization.Saving")}
                            </p>
                        </>
                    )}
                    {status === "saved" && (
                        <>
                            <CheckIcon className="w-[1.2cqw] h-[1.2cqw] text-accent" />
                            <p className="select-none text-lesson-small text-accent">
                                {t("Memorization.Saved")}
                            </p>
                        </>
                    )}
                    {status === "error" && (
                        <p className="select-none text-lesson-small text-error">
                            {t("Memorization.Error")}
                        </p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-3 gap-lessonG-regular">
                {OPTIONS.map(({ type, Icon, titleKey, descriptionKey }) => {
                    const active = selected === type;
                    return (
                        <button
                            key={type}
                            type="button"
                            onClick={() => handleSelect(type)}
                            disabled={status === "saving"}
                            className={`flex flex-col gap-[0.8cqw] items-start text-left rounded-lesson-medium p-lessonCS-small
                            border-[1.5px] transition-all duration-150 disabled:cursor-wait
                            ${active
                                ? "border-accent bg-accent/5 shadow-[0_0.2cqw_0.8cqw_rgba(43,61,255,0.12)]"
                                : "border-hint/20 hover:border-accent/30 hover:bg-accent/[0.02]"}`}
                        >
                            <div className="flex items-center justify-between w-full">
                                <div className={`flex items-center justify-center w-[2.6cqw] h-[2.6cqw] rounded-[0.7cqw]
                                    ${active ? "bg-accent text-white" : "bg-hint/10 text-hint"}`}>
                                    <Icon className="w-[1.4cqw] h-[1.4cqw]" />
                                </div>
                                <div className={`w-[1.2cqw] h-[1.2cqw] rounded-full border-[1.5px] flex items-center justify-center shrink-0
                                    ${active ? "border-accent" : "border-hint/40"}`}>
                                    {active && <div className="w-[0.6cqw] h-[0.6cqw] rounded-full bg-accent" />}
                                </div>
                            </div>

                            <p className={`select-none font-semibold text-lesson-default
                                ${active ? "text-accent" : "text-text"}`}>
                                {t(titleKey)}
                            </p>

                            <p className="select-none font-normal text-lesson-small text-hint leading-[1.6cqw]">
                                {t(descriptionKey)}
                            </p>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}