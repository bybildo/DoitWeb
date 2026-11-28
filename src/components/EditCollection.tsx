import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { PrivacyType, UsersAcessesResponse } from "@api/dtos";
import { useGlobalBuild } from "@contexts/GlobalContext";
import { useCollectionAccessLoader, useUpdateCollectionImage, useUpdateCollectionInformation } from "@hooks/CollectionQueryHooks";
import PhotoUpload from "@components/PhotoUpload";
import SetPrivacyDropdown from "@components/SetPrivacyDropdown";
import Spinner from "./ui/Spinner";
import { MAX_PASSWORD_LENGTH } from "@constants/length";

const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 500;

type Props = {
    collectionId: string;
    title: string;
    description?: string | null;
    privacy: PrivacyType;
    imageUrl?: string | null;
    onClose: () => void;
    className?: string;
};

export default function EditCollection({
    collectionId,
    title: initialTitle,
    description: initialDescription,
    privacy: initialPrivacy,
    imageUrl,
    onClose,
    className = "",
}: Props) {
    const { t } = useTranslation();
    const { addError, addSuccess } = useGlobalBuild();

    const [title, setTitle] = useState(initialTitle);
    const [description, setDescription] = useState(initialDescription ?? "");
    const [privacy, setPrivacy] = useState<PrivacyType>(initialPrivacy);
    const [newImage, setNewImage] = useState<File | null>(null);
    const [password, setPassword] = useState("");
    const [userNames, setUserNames] = useState<UsersAcessesResponse[]>([]);

    const [initialPassword, setInitialPassword] = useState("");
    const [initialUserNames, setInitialUserNames] = useState<UsersAcessesResponse[]>([]);

    const { mutateAsync: updateInformation, isPending: isInfoSaving } = useUpdateCollectionInformation(addError);
    const { mutateAsync: updateImage, isPending: isImageSaving } = useUpdateCollectionImage(addError);
    const { data: accessData } = useCollectionAccessLoader(collectionId);

    const isSaving = isInfoSaving || isImageSaving;

    const isTitleChanged = title.trim() !== initialTitle;
    const isDescriptionChanged = description.trim() !== (initialDescription ?? "");
    const isPrivacyChanged = privacy !== initialPrivacy || (privacy === "ByPassword" && password !== initialPassword) || (privacy === "ByUsername" && JSON.stringify(userNames) !== JSON.stringify(initialUserNames));
    const isInfoDirty = isTitleChanged || isDescriptionChanged || isPrivacyChanged;
    const isImageDirty = newImage !== null;
    const isDirty = isInfoDirty || isImageDirty;
    const canSave = isDirty && title.trim().length > 0 && !isSaving;

    const isValidateInfo = () => {
        if (title.trim().length === 0) {
            addError(t("Collection.Validation.EmptyTitle"));
            return false;
        }

        if (title.trim().length > MAX_TITLE_LENGTH) {
            addError(t("Collection.Validation.TitleTooLong"));
            return false;
        }

        if (description.trim().length > MAX_DESCRIPTION_LENGTH) {
            addError(t("Collection.Validation.DescriptionTooLong"));
            return false;
        }

        if (privacy === "ByPassword" && password.trim().length === 0) {
            addError(t("Collection.Validation.EmptyPassword"));
            return false;
        }

        if (privacy === "ByPassword" && password.trim().length > MAX_PASSWORD_LENGTH) {
            addError(t("Collection.Validation.PasswordTooLong"));
            return false;
        }

        return true;
    }

    const handleSave = async () => {
        if (!isValidateInfo()) return;

        if (!canSave) return;

        const tasks: Promise<unknown>[] = [];

        if (isInfoDirty) {
            tasks.push(updateInformation({
                collectionId,
                title: isTitleChanged ? title.trim() : undefined,
                description: isDescriptionChanged ? description.trim() : undefined,
                privacy: isPrivacyChanged ? privacy : undefined,
                password: isPrivacyChanged && privacy === "ByPassword" ? password.trim() : undefined,
                usersIds: isPrivacyChanged && privacy === "ByUsername" ? userNames.map((u) => u.userId) : undefined,
            }));
        }

        if (newImage) {
            tasks.push(updateImage({ collectionId, imageFile: newImage }));
        }

        try {
            await Promise.all(tasks);
        } catch {
            return;
        }

        addSuccess("Collection.Edit.SuccessCollectionUpdate");
        onClose();
    };

    useEffect(() => {
        if (accessData) {
            setInitialPassword(accessData.password || "");
            setInitialUserNames(accessData.userAccess || []);
            setPassword(accessData.password || "");
            setUserNames(accessData.userAccess || []);
        }
    }, [accessData]);

    return (
        <div className={`relative flex flex-col gap-lessonG-large w-full bg-white rounded-large shadow-default p-lessonCS-large ${className}`}>
            <div className="flex flex-row gap-lessonG-large">
                <PhotoUpload
                    className="w-[240px] h-[180px] shrink-0"
                    exportFile={newImage ?? imageUrl}
                    setFile={setNewImage}
                    onRemove={() => setNewImage(null)}
                    textClassName="text-lesson-default"
                    subtextClassName="text-lesson-small"
                    replaceTextClassName="text-lesson-small"
                    iconContainerClassName="w-[44px] h-[44px]"
                    iconClassName="w-[22px] h-[22px]"
                    contentGapClassName="gap-[8px]"
                    removeButtonClassName="w-[26px] h-[26px]"
                    removeIconClassName="w-[12px] h-[12px]"
                />

                <div className="flex flex-col gap-lessonG-regular flex-1 min-w-0">
                    <div className="flex flex-col gap-[6px]">
                        <label className="text-lesson-small font-semibold text-hint select-none">
                            {t("Collection.Edit.Title")}
                        </label>
                        <div className="flex flex-row gap-[10px]">
                            <div className="relative flex-1 min-w-0">
                                <input
                                    type="text"
                                    value={title}
                                    maxLength={MAX_TITLE_LENGTH}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder={t("Collection.Edit.TitlePlaceholder")}
                                    className="w-full rounded-lesson-medium border border-hint/20 bg-primary
                                pl-lessonSS-medium pr-[64px] py-[10px] text-lesson-default text-text
                                outline-none focus:border-accent/50 transition-colors placeholder:text-hint"
                                />
                                <span className="absolute right-[10px] top-1/2 -translate-y-1/2 text-[11px] text-hint select-none">
                                    {title.length}/{MAX_TITLE_LENGTH}
                                </span>
                            </div>
                            <SetPrivacyDropdown value={privacy} onChange={setPrivacy} password={password} setPassword={setPassword}
                            userNames={userNames} setUserNames={setUserNames}/>
                        </div>
                    </div>

                    <div className="flex flex-col gap-[6px]">
                        <label className="text-lesson-small font-semibold text-hint select-none">
                            {t("Collection.Edit.Description")}
                        </label>
                        <div className="relative">
                            <textarea
                                value={description}
                                maxLength={MAX_DESCRIPTION_LENGTH}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder={t("Collection.Edit.DescriptionPlaceholder")}
                                rows={3}
                                className="w-full resize-none rounded-lesson-medium border border-hint/20 bg-primary
                                px-lessonSS-medium pt-[10px] pb-[22px] text-lesson-default text-text
                                outline-none focus:border-accent/50 transition-colors placeholder:text-hint"
                            />
                            <span className="absolute right-[10px] bottom-[6px] text-[11px] text-hint select-none">
                                {description.length}/{MAX_DESCRIPTION_LENGTH}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-row items-center justify-end gap-lessonG-regular pt-lessonG-regular ">
                <div className="flex flex-row gap-lessonG-regular">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        className="rounded-lesson-medium px-lessonCS-medium py-[8px]
                        text-lesson-default font-semibold text-hint border border-hint/25
                        hover:bg-hint/5 transition-colors disabled:opacity-50"
                    >
                        {t("Collection.Edit.Cancel")}
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={!canSave}
                        className="flex items-center gap-[6px] rounded-lesson-medium px-lessonCS-medium py-[8px]
                        text-lesson-default font-semibold text-white bg-accent
                        hover:bg-accent/90 transition-colors disabled:opacity-40"
                    >
                        {isSaving && <Spinner className="w-[14px] h-[14px] text-white" />}
                        {isSaving ? t("Collection.Edit.Saving") : t("Collection.Edit.Save")}
                    </button>
                </div>
            </div>
        </div>
    );
}