import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import ImportFromText from "./ImportFromText";
import ImportFromQuizlet from "./ImportFromQuizlet";
import GenerateFromAI from "./GenerateFromAI"
import type { CardResponse } from "@api/dtos";
import type { ParsedLessonImport } from "@app-types/types";

type ImportMethod = "text" | "quizlet" | "generate" | "file";

type MethodConfig = {
    id: ImportMethod;
    labelKey: string;
    available: boolean;
};

const METHODS: MethodConfig[] = [
    { id: "text", labelKey: "Import.Methods.Text", available: true },
    { id: "quizlet", labelKey: "Import.Methods.Quizlet", available: true },
    { id: "generate", labelKey: "Import.Methods.Generate", available: true },
    { id: "file", labelKey: "Import.Methods.File", available: false },
];

type Props = {
    onClose: () => void;
    onImport: (cards: CardResponse[]) => void;
    onExpandedImport: (json: ParsedLessonImport) => void;
};

export default function Import({ onClose, onImport, onExpandedImport }: Props) {
    const { t } = useTranslation();
    const containerRef = useRef<HTMLDivElement>(null);
    const [selectedMethod, setSelectedMethod] = useState<ImportMethod>("text");

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose]);

    return (
        <div className="fixed top-0 left-0 w-full h-full bg-black/40 flex items-center justify-center z-100">
            <div
                ref={containerRef}
                className="@container flex w-[65vw] min-h-[80vh] max-h-[85vh] rounded-[1.6cqw] bg-primary shadow-default overflow-hidden"
            >
                <div className="w-[20vw] shrink-0 border-r border-hint/15 px-[1.5cqw] py-[3cqw] flex flex-col gap-[1cqw]">
                    <p className="select-none font-default font-semibold text-addLesson-title text-text">
                        {t("Import.Title")}
                    </p>

                    <div className="flex flex-col gap-[0.6cqw]">
                        {METHODS.map(({ id, labelKey, available }) => {
                            const active = selectedMethod === id;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    disabled={!available}
                                    onClick={() => available && setSelectedMethod(id)}
                                    className={`flex items-center gap-[1cqw] px-[1cqw] py-[1.1cqw] rounded-[0.8cqw]
                                    font-default font-medium text-addLesson-default text-left
                                    transition-colors duration-150
                                    ${active
                                        ? "bg-accent/10 text-accent"
                                        : "bg-transparent text-hint hover:bg-hint/10 hover:text-text"}
                                    ${!available ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                                >
                                    <span>{t(labelKey)}</span>
                                    {!available && (
                                        <span className="ml-auto text-[1.2cqw] font-semibold text-hint bg-hint/10 px-[0.8cqw] py-[0.2cqw] rounded-[0.5cqw]">
                                            {t("Import.Soon")}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="flex-1 px-[2.5cqw] py-[3cqw] overflow-y-auto">
                    {selectedMethod === "generate" && (
                        <GenerateFromAI onCancel={onClose} onImport={onImport} />
                    )}
                    {selectedMethod === "text" && (
                        <ImportFromText onCancel={onClose} onImport={onImport} onExpandedImport={onExpandedImport} />
                    )}
                    {selectedMethod === "quizlet" && (
                        <ImportFromQuizlet onCancel={onClose} onImport={onImport} />
                    )}
                </div>
            </div>
        </div>
    );
}