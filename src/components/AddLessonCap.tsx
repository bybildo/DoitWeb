import ArrowIcon from "./icons/arrow";
import { useTranslation } from "react-i18next";
import AccentLightButton from "./ui/AccentLightButton";
import DoneIcon from "./icons/done";

type Props = {
    className?: string,
    OnBack?: () => void
    onDraft?: () => void
    onSave?: () => void
}

export default function AddLessonCap({ className, OnBack, onDraft, onSave }: Props) {
    const { t } = useTranslation();

    return (
        <div
            style={{ containerType: "size" }} className={`@container bg-backround top-0 right-0 
            flex items-center justify-between px-[2vw] font-default ${className}`}
        >
            <button
                className="flex flex-row items-center group align-center gap-[12cqh]"
                onClick={OnBack}
            >
                <div
                    className="aspect-square h-[54cqh] p-[9.6cqh] flex items-center shadow-default rounded-full bg-primary
                    transition-shadow duration-200 ease-out group-hover:shadow-text/25 group-active:scale-97"
                >
                    <ArrowIcon className="text-accent w-full h-full" />
                </div>
                <p className="text-[24cqh] text-text">{t('AddLesson.Cap.Back')}</p>
            </button>

            <div className="flex flex-row gap-[24cqh]">
                <button
                    className="text-text/65 text-[24cqh] hover:opacity-80 transition-[transform,opacity] duration-200 active:scale-97"
                    onClick={onDraft}
                >
                    {t('AddLesson.Cap.Draft')}
                </button>

                <AccentLightButton
                    className="rounded-[10cqh] gap-[9.6cqh] text-[24cqh] px-[19.2cqh] py-[12cqh] 
                    shadow-default-light/20! active:scale-97 transition-[transform,opacity] duration-200"
                    onClick={onSave}
                >
                    <DoneIcon className="w-auto h-[36cqh] text-primary" />
                    {t('AddLesson.Cap.Save')}
                </AccentLightButton>
            </div>
        </div>
    );
}