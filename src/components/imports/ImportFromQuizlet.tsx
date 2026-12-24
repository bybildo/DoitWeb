import type { CardResponse, QuizletExportRequest } from "@api/dtos";
import { AchievementCodeType } from "@api/dtos";
import { exportFromQuizlet } from "@api/importApi";
import ClipboardIcon from "@components/icons/clipboard";
import Spinner from "@components/ui/Spinner";
import { useUnlockAchievementMutation } from "@hooks/AchievementQueryHooks";
import { useState } from "react";
import { useTranslation } from "react-i18next";

type Props = {
    onCancel: () => void;
    onImport: (cards: CardResponse[]) => void;
};

export default function ImportFromQuizlet({ onCancel, onImport }: Props) {
    const { t } = useTranslation();
    const { unlock } = useUnlockAchievementMutation();
    const [url, setUrl] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const runImport = async (link: string) => {
        if (!link.trim()) return;

        setIsLoading(true);
        setError(null);

        try {
            const request: QuizletExportRequest = { quizletPath: link.trim() };
            const cards: CardResponse[] = await exportFromQuizlet(request);

            if (cards.length > 0) {
                unlock(AchievementCodeType.FirstQuizletImport);
            }

            onImport(cards);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasteAndImport = async () => {
        try {
            const clipboardText = await navigator.clipboard.readText();
            setUrl(clipboardText);
            await runImport(clipboardText);
        } catch {
            setError(t("Import.Quizlet.ClipboardError"));
        }
    };

    return (
        <div className="flex flex-col gap-[2.5cqw]">
            <div className="flex flex-col gap-[1cqw]">
                <p className="select-none font-default font-semibold text-addLesson-default text-text">
                    {t("Import.Quizlet.Title")}
                </p>

                <p className="select-none font-default font-normal text-addLesson-default text-hint">
                    {t("Import.Quizlet.Description")}
                </p>
            </div>
            
            <div className="flex flex-col gap-[0.8cqw]">
                <div className="relative w-full">
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && runImport(url)}
                        placeholder={t("Import.Quizlet.Placeholder")}
                        disabled={isLoading}
                        className="w-full rounded-[0.8cqw] border border-hint/30 focus:border-accent/50
                        bg-primary pl-[1.2cqw] pr-[4.2cqw] py-[0.9cqw] font-default text-addLesson-default
                        text-text placeholder:text-hint outline-none transition-colors disabled:opacity-50"
                    />
                    <button
                        type="button"
                        onClick={handlePasteAndImport}
                        disabled={isLoading}
                        title={t("Import.Quizlet.PasteAndImport")}
                        className="absolute right-[0.5cqw] top-1/2 -translate-y-1/2 flex items-center justify-center
                        w-[2.8cqw] h-[2.8cqw] rounded-[0.6cqw] text-accent
                        hover:bg-accent/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <ClipboardIcon className="w-[1.5cqw] h-[1.5cqw]" />
                    </button>
                </div>

                {isLoading && (
                    <div className="flex items-center gap-[0.8cqw] px-[0.2cqw]">
                        <Spinner className="w-[1.4cqw] h-[1.4cqw] text-accent" />
                        <p className="select-none font-default font-medium text-addLesson-small text-hint">
                            {t("Import.Quizlet.LoadingHint")}
                        </p>
                    </div>
                )}

                {error && !isLoading && (
                    <p className="select-none font-default font-medium text-addLesson-small text-error">
                        {error}
                    </p>
                )}
            </div>

            <div className="flex justify-end gap-[1cqw]">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isLoading}
                    className="select-none rounded-[0.8cqw] px-[1.4cqw] py-[0.7cqw]
                    font-default font-semibold text-addLesson-small text-hint
                    border border-hint/30 hover:bg-hint/10 transition-colors disabled:opacity-50"
                >
                    {t("Import.Text.Cancel")}
                </button>
                <button
                    type="button"
                    onClick={() => runImport(url)}
                    disabled={isLoading || !url.trim()}
                    className="flex items-center gap-[0.7cqw] select-none rounded-[0.8cqw] px-[1.4cqw] py-[0.7cqw]
                    font-default font-semibold text-addLesson-small text-white
                    bg-accent hover:bg-accent/90 transition-colors disabled:opacity-50"
                >
                    {isLoading && <Spinner className="w-[1.2cqw] h-[1.2cqw] text-white" />}
                    {isLoading ? t("Import.Quizlet.Loading") : t("Import.Text.Import")}
                </button>
            </div>
        </div>
    );
}