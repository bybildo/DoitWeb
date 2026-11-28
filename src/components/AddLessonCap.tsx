import ArrowIcon from "./icons/arrow";
import { useTranslation } from "react-i18next";
import AccentLightButton from "./ui/AccentLightButton";
import DoneIcon from "./icons/done";
import { useAddLessonBuild } from "@contexts/AddLessonContext";
import { useNavigate } from "react-router-dom";
import { useGlobalBuild } from "@contexts/GlobalContext";

type Props = {
    className?: string,
}

export default function AddLessonCap({ className }: Props) {
    const navigate = useNavigate();
    const { addSuccess } = useGlobalBuild();
    const { t } = useTranslation();
    const { type, saveLesson, saveDraft, deleteDraft, deleteLesson, updateLesson } = useAddLessonBuild();

    const handleSave = async () => {
        const result = type === "lesson" ? await updateLesson() : await saveLesson();

        if (!result || !result.success) return;

        if (type === "lesson" && result) {
            addSuccess(t("AddLesson.Cap.Updated"));
        }
        else if (type === "new" && result) {
            addSuccess(t("AddLesson.Cap.Created"));
        }
        
        if (result) navigate('/lessons/' + result.id);
    };

    const onSaveDraft = async () => {
        if (await saveDraft()){
            addSuccess(t("AddLesson.Cap.DraftSaved"));
            navigate('/');
        }
    }

    const onBack = () => {
        navigate(-1);
    }

    const onDeleteDraft = async () => {
        await deleteDraft();
        addSuccess(t("AddLesson.Cap.DraftDeleted"));
        navigate('/');
    }

    const onDeleteLesson = async () => {
        if (await deleteLesson()) {
            addSuccess(t("AddLesson.Cap.Deleted"));
            navigate('/');
        }
    }

    return (
        <div
            style={{ containerType: "size" }} className={`@container bg-backround top-0 right-0 
            flex items-center justify-between px-[2vw] font-default ${className}`}
        >
            <button
                className="flex flex-row items-center group align-center gap-[12cqh]"
                onClick={onBack}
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
                {
                    type === "draft" &&
                    <button
                        className="text-text/65 text-[24cqh] hover:opacity-80 transition-[transform,opacity] duration-200 active:scale-97"
                        onClick={onDeleteDraft}>
                        {t('AddLesson.Cap.DeleteDraft')}
                    </button>
                }

                {
                    type === "lesson" &&
                    <button
                        className="text-error/90 text-[24cqh] hover:opacity-80 transition-[transform,opacity] duration-200 active:scale-97"
                        onClick={onDeleteLesson}>
                        {t('AddLesson.Cap.DeleteLesson')}
                    </button>
                }

                {(type === "draft" || type === "new") &&
                    <button
                        className="text-text/65 text-[24cqh] hover:opacity-80 transition-[transform,opacity] duration-200 active:scale-97"
                        onClick={onSaveDraft}>
                        {t('AddLesson.Cap.SaveDraft')}
                    </button>}

                <AccentLightButton
                    className="rounded-[10cqh] gap-[9.6cqh] text-[24cqh] px-[19.2cqh] py-[12cqh] 
                    shadow-default-light/20! active:scale-97 transition-[transform,opacity] duration-200"
                    onClick={handleSave}>
                    <DoneIcon className="w-auto h-[36cqh] text-primary" />
                    {type === "lesson" ? t('AddLesson.Cap.Update') : t('AddLesson.Cap.Create')}
                </AccentLightButton>
            </div>
        </div>
    );
}