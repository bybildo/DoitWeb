import type { GoogleTokenRequest, UpdateNameRequest, UpdateUsernameRequest } from "@api/dtos";
import type { UploadUserImageRequest } from "@app-types/types";
import GoogleVerifyButton from "@components/GoogleVerifyButton";
import PhotoUpload from "@components/PhotoUpload";
import AccentLightButton from "@components/ui/AccentLightButton";
import { useGlobalBuild } from "@contexts/GlobalContext";
import { useUpdateEmail } from "@hooks/AuthQueryHooks";
import { useEditUserInfo } from "@hooks/useEditUserInfo";
import { useMyUserInfoLoader, useUpdateImage, useUpdateName, useUpdateUserName } from "@hooks/UserQueryHools";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export default function AccountInformationSetting() {
    const { t } = useTranslation();
    const { data: user, isLoading: userLoading } = useMyUserInfoLoader();
    const { addError, addSuccess } = useGlobalBuild();

    const { mutateAsync: updateEmail, isPending: updateEmailIsPending } = useUpdateEmail(addError);
    const { mutateAsync: updateName, isPending: updateNameIsPending } = useUpdateName(addError);
    const { mutateAsync: updateUsername, isPending: updateUsernameIsPending } = useUpdateUserName(addError);
    const { mutateAsync: updateImage, isPending: updateImageIsPending } = useUpdateImage(addError);

    const isPending = updateEmailIsPending || updateNameIsPending || updateUsernameIsPending || updateImageIsPending;

    const [isEditing, setIsEditing] = useState(false);
    const [isEditPending, setIsEditPending] = useState(false);

    const [fullName, setFullName] = useState("Loading...");
    const [username, setUsername] = useState("Loading...");
    const [email, setEmail] = useState("Loading...");
    const [imageUrl, setImageUrl] = useState("https://i.pinimg.com/564x/c6/00/f2/c600f276b3f7cafcd572402ac86e489b.jpg");
    const [newImage, setNewImage] = useState<File | null>(null);

    const [originalData, setOriginalData] = useState({ fullName, username });
    const [googleToken, setGoogleToken] = useState<string | null>(null);
    const { NameError, UsernameError } = useEditUserInfo({ username, name: fullName, originalName: originalData.fullName, originalUsername: originalData.username });

    useEffect(() => {
        if (user) {
            setFullName(user.name);
            setUsername(user.username);
            setEmail(user.email);
            setImageUrl(user.imageUrl);
        }
    }, [user]);

    if (userLoading) {
        return <div>Loading...</div>;
    }

    if (!user) {
        return <div>User not found</div>;
    }

    <GoogleVerifyButton
        onVerified={(token: string) => {
            setGoogleToken(token);
        }}
    />

    const handleEditClick = () => {
        setOriginalData({ fullName, username });
        setIsEditing(true);
    };

    const handleCancelClick = () => {
        setFullName(originalData.fullName);
        setUsername(originalData.username);
        setIsEditing(false);
    };

    const isEdit = originalData.username !== username || originalData.fullName !== fullName || googleToken || newImage;

    const handleSaveClick = async () => {
        if (isPending || isEditPending) return;
        if (NameError || UsernameError) {
            addError("Settings.Account.Errors.UncorrectData");
            return;
        }

        if (!isEdit) {
            setIsEditing(false);
            return;
        }

        setIsEditPending(true);

        if (originalData.fullName !== fullName)
            await updateName({ name: fullName } as UpdateNameRequest);

        if (originalData.username !== username)
            await updateUsername({ username } as UpdateUsernameRequest);

        if (newImage)
            await updateImage({ image: newImage } as UploadUserImageRequest);

        if (googleToken)
            await updateEmail({ googleToken } as GoogleTokenRequest);

        setNewImage(null);
        setGoogleToken(null);

        addSuccess(t("Settings.Account.Success"));
        setIsEditing(false);
        setIsEditPending(false);
    };

    return (
        <div className="bg-primary rounded-lesson-large shadow-default p-lessonCS-large flex flex-col gap-lessonG-large">
            <div className="flex flex-col gap-[2px]">
                <h2 className="text-lesson-title font-bold text-text">
                    {t("Settings.Account.Title")}
                </h2>
                <p className="text-lesson-default text-hint">
                    {t("Settings.Account.Subtitle")}
                </p>
            </div>

            <div className="flex flex-row gap-lessonG-large">
                <div className="flex flex-col items-center gap-lessonG-regular w-[140px] shrink-0">
                    <div className="relative w-[110px] h-[110px] rounded-full bg-hint/10 overflow-hidden">
                        <img
                            src={imageUrl}
                            alt=""
                            className="w-full h-full object-cover bg-primary"
                        />
                        {isEditing &&
                            (<div className="absolute top-0 left-0 flex items-center justify-center w-full h-full bg-primary/60">
                                <PhotoUpload
                                    setFile={setNewImage}
                                    className="w-full"
                                    textClassName="text-[10px]"
                                    subtextClassName="text-[8px] text-text"
                                    replaceTextClassName="text-[10px]"
                                    containerClassName="aspect-square rounded-full border-[0.1cqw]"
                                    iconContainerClassName="w-[1.3cqw] h-[1.3cqw]"
                                    iconClassName="w-[1cqw] h-[1cqw]"
                                    contentGapClassName="gap-[2px]"
                                    removeButtonClassName="w-[1.2cqw] h-[1.2cqw]"
                                    removeIconClassName="w-[0.5cqw] h-[0.5cqw]"
                                />
                            </div>)
                        }
                    </div>
                    {isEditing &&
                        (<p className="text-lesson-small text-hint text-center leading-snug">
                            {t("Settings.Account.PhotoHint")}
                        </p>)}
                </div>

                <div className="flex-1 flex flex-col gap-lessonG-medium">
                    <FormField
                        label={t("Settings.Account.Name")}
                        value={fullName}
                        onChange={setFullName}
                        isEditing={isEditing}
                        error={NameError}
                    />
                    <FormField
                        label={t("Settings.Account.Username")}
                        value={username}
                        onChange={setUsername}
                        isEditing={isEditing}
                        error={isEditPending ? "" : UsernameError}
                    />
                    <div className="flex flex-col gap-[5px]">
                        <label className="text-lesson-default font-semibold text-text">
                            {t("Settings.Account.Email")}
                        </label>

                        {isEditing ?
                            <div className="w-full rounded-lesson-medium border border-transparent bg-transparent text-lesson-default text-text break-words">
                                <GoogleVerifyButton onVerified={(token: string) => { setGoogleToken(token); }} />
                            </div>
                            :
                            <div className="w-full rounded-lesson-medium border border-transparent bg-transparent text-lesson-default text-text break-words">
                                {email}
                            </div>
                        }
                    </div>

                    <div className="flex justify-end gap-[15px]">
                        {!isEditing ? (
                            <button className="cursor-pointer text-lesson-default font-semibold text-hint hover:text-text transition-colors"
                                onClick={handleEditClick}>
                                {t("Settings.Account.Edit")}
                            </button>
                        ) : (
                            <>
                                <button className="cursor-pointer text-lesson-default font-semibold text-hint hover:text-text transition-colors"
                                    onClick={handleCancelClick}>
                                    {t("Settings.Account.Cancel")}
                                </button>
                                <AccentLightButton
                                    className="p-[6px] text-lesson-default rounded-lesson-small disabled:opacity-50 disabled:cursor-not-allowed! transition-opacity!"
                                    disabled={!isEdit || isEditPending}
                                    onClick={handleSaveClick}>
                                    {t("Settings.Account.SaveChanges")}
                                </AccentLightButton>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div >
    );
}

function FormField({
    label,
    value,
    onChange,
    type = "text",
    isEditing,
    error
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    isEditing: boolean;
    error: string;
}) {
    return (
        <div className="flex flex-col gap-[5px]">
            <label className="text-lesson-default font-semibold text-text">
                {label}
            </label>
            {isEditing ? (
                <div className="flex flex-col gap-[2px]">
                    <input
                        type={type}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="w-full rounded-lesson-medium border border-hint/20 bg-primary
                    px-lessonSS-medium py-[10px] text-lesson-default text-text
                    outline-none focus:border-accent/50 transition-colors"
                    />
                    {error && <p className="text-lesson-small text-error">{error}</p>}
                </div>
            ) : (
                <div className="w-full rounded-lesson-medium border border-transparent bg-transparent
                    text-lesson-default text-text break-words">
                    {value}
                </div>
            )}
        </div>
    );
}