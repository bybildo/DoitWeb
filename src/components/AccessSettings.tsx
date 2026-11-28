import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    PrivacyType, type SearchRequest, type ShortUserInfoResponse, type UsersAcessesResponse,
} from "@api/dtos";
import { useSearchUsers } from "@hooks/SearchQueryHooks";
import { DateFormatter } from "@utils/DateFormatter";
import { usePrivacySettingsLoader, useUpdateUserAccess, useUpdateLessonPassword } from "@hooks/LessonsQueryHooks";
import { useCollectionAccessLoader, useSetCollectionAccess } from "@hooks/CollectionQueryHooks";
import PasswordInput from "./PasswordInput";
import CheckIcon from "./icons/check";
import CloseIcon from "./icons/close";

type BaseProps = {
    isEnabled: boolean;
    privacy?: PrivacyType;
    onClose: () => void;
    className?: string;
};

type LessonProps = BaseProps & {
    lessonId: string;
};

type CollectionProps = BaseProps & {
    collectionId: string;
};

type AccessData = {
    password?: string | null;
    userAccess?: UsersAcessesResponse[] | null;
};

type SavePayload = {
    users: UsersAcessesResponse[];
    isUsersDirty: boolean;
    newPassword: string;
    isPasswordDirty: boolean;
};

type ViewProps = BaseProps & {
    data?: AccessData;
    isPending: boolean;
    isSaving: boolean;
    onSave: (payload: SavePayload) => Promise<void>;
};

export function LessonAccessSettings({ isEnabled, lessonId, privacy, onClose, className = "" }: LessonProps) {
    const { data, isPending } = usePrivacySettingsLoader(lessonId, isEnabled);
    const { mutateAsync: updateUserAccess, isPending: isUserAccessSaving } = useUpdateUserAccess(lessonId);
    const { mutateAsync: updateLessonPassword, isPending: isPasswordSaving } = useUpdateLessonPassword(lessonId);

    const handleSave = async ({ users, isUsersDirty, newPassword, isPasswordDirty }: SavePayload) => {
        const tasks: Promise<unknown>[] = [];

        if (isUsersDirty) {
            tasks.push(updateUserAccess({
                userIds: users.map(u => u.userId),
            }));
        }

        if (isPasswordDirty) {
            tasks.push(updateLessonPassword({
                password: newPassword,
            }));
        }

        await Promise.all(tasks);
        onClose();
    };

    return (
        <AccessSettingsView
            isEnabled={isEnabled}
            privacy={privacy}
            data={data}
            isPending={isPending}
            isSaving={isUserAccessSaving || isPasswordSaving}
            onSave={handleSave}
            onClose={onClose}
            className={className}
        />
    );
}

export function CollectionAccessSettings({ isEnabled, collectionId, privacy, onClose, className = "" }: CollectionProps) {
    const { data, isPending } = useCollectionAccessLoader(collectionId, isEnabled);
    const { mutateAsync: updateCollectionAccess, isPending: isSaving } = useSetCollectionAccess(collectionId);

    const handleSave = async ({ users, newPassword, isPasswordDirty }: SavePayload) => {
        await updateCollectionAccess({
            privacyType: privacy!,
            collectionId,
            password: isPasswordDirty ? newPassword : null,
            usersIds: users.map(u => u.userId),
        });
        onClose();
    };

    return (
        <AccessSettingsView
            isEnabled={isEnabled}
            privacy={privacy}
            data={data}
            isPending={isPending}
            isSaving={isSaving}
            onSave={handleSave}
            onClose={onClose}
            className={className}
        />
    );
}

function AccessSettingsView({ isEnabled, privacy, data, isPending, isSaving, onSave, onClose, className = "" }: ViewProps) {
    const { t } = useTranslation();

    const [users, setUsers] = useState<UsersAcessesResponse[]>([]);
    const [newPassword, setNewPassword] = useState("");
    const [userSearchText, setUserSearchText] = useState("");

    const initialUserIdsRef = useRef<string[]>([]);

    useEffect(() => {
        if (!data) return;

        const loadedUsers = data.userAccess ?? [];
        setUsers(loadedUsers);
        initialUserIdsRef.current = loadedUsers.map(u => u.userId);
        setNewPassword("");
    }, [data]);

    useEffect(() => {
        if (!isEnabled) {
            setUserSearchText("");
            setNewPassword("");
        }
    }, [isEnabled]);

    const isUsersDirty = useMemo(() => {
        const currentIds = users.map(u => u.userId).sort();
        const initialIds = [...initialUserIdsRef.current].sort();
        if (currentIds.length !== initialIds.length) return true;
        return currentIds.some((id, i) => id !== initialIds[i]);
    }, [users]);

    const isPasswordDirty = privacy === PrivacyType.ByPassword && newPassword.trim().length > 0;
    const isDirty = isUsersDirty || isPasswordDirty;

    const userSearchRequest: SearchRequest = useMemo(() => ({
        text: userSearchText.trim(),
        take: 5,
    }), [userSearchText]);

    const { data: foundUsers, isPending: isSearchPending } = useSearchUsers(
        userSearchRequest,
        privacy === PrivacyType.ByUsername && userSearchText.trim().length > 0
    );

    const userIds = useMemo(() => new Set(users.map(u => u.userId)), [users]);

    const handleAddUser = (user: ShortUserInfoResponse) => {
        if (userIds.has(user.id)) return;
        setUsers(prev => [
            {
                userId: user.id,
                name: user.name,
                username: user.username ?? "",
                pictureUrl: user.pictureUrl,
                addedAt: new Date().toISOString(),
            },
            ...prev,
        ]);
    };

    const handleRemoveUser = (userId: string) => {
        setUsers(prev => prev.filter(u => u.userId !== userId));
    };

    const handleCancel = () => {
        const loadedUsers = data?.userAccess ?? [];
        setUsers(loadedUsers);
        setNewPassword("");
        setUserSearchText("");
        onClose();
    };

    const handleSaveClick = async () => {
        if (!isDirty || isSaving) return;
        await onSave({ users, isUsersDirty, newPassword, isPasswordDirty });
    };

    if (!isEnabled) return null;

    return (
        <div className={className}>
            <div className="flex flex-col gap-lessonG-large w-full">
                {privacy === PrivacyType.ByPassword && (
                    <div className="flex flex-row gap-lessonG-regular">
                        <div className="flex flex-col gap-[6px] flex-1">
                            <label className="text-lesson-small font-semibold text-hint select-none">
                                {t("AccessSettings.CurrentPassword")}
                            </label>
                            <PasswordInput
                                value={data?.password ?? ""}
                                onChange={() => { }}
                                disabled
                                placeholder={t("AccessSettings.NoPasswordSet")}
                            />
                        </div>
                        <div className="flex flex-col gap-[6px] flex-1">
                            <label className="text-lesson-small font-semibold text-hint select-none">
                                {t("AccessSettings.NewPassword")}
                            </label>
                            <PasswordInput
                                value={newPassword}
                                onChange={setNewPassword}
                                placeholder={t("AccessSettings.NewPasswordPlaceholder")}
                            />
                        </div>
                    </div>
                )}

                {privacy === PrivacyType.ByUsername && (
                    <div className="flex flex-col gap-lessonG-regular">
                        <label className="text-lesson-small font-semibold text-hint select-none">
                            {t("AccessSettings.AddUsers")}
                        </label>
                        <input
                            type="text"
                            value={userSearchText}
                            onChange={(e) => setUserSearchText(e.target.value)}
                            placeholder={t("AccessSettings.SearchUsersPlaceholder")}
                            className="w-full rounded-lesson-medium border border-hint/20 bg-primary
                            px-lessonSS-medium py-[10px] text-lesson-default text-text
                            outline-none focus:border-accent/50 transition-colors"
                        />

                        {userSearchText.trim().length > 0 && (
                            <div className="flex flex-col gap-[4px]">
                                {isSearchPending && (
                                    <p className="text-lesson-small text-hint select-none px-[4px]">
                                        {t("AccessSettings.Searching")}
                                    </p>
                                )}
                                {!isSearchPending && (foundUsers?.length ?? 0) === 0 && (
                                    <p className="text-lesson-small text-hint select-none px-[4px]">
                                        {t("AccessSettings.NoUsersFound")}
                                    </p>
                                )}
                                {foundUsers?.map((user) => {
                                    const alreadyAdded = userIds.has(user.id);
                                    return (
                                        <button
                                            key={user.id}
                                            type="button"
                                            disabled={alreadyAdded}
                                            onClick={() => handleAddUser(user)}
                                            className={`flex items-center gap-lessonG-regular rounded-lesson-medium p-[6px] text-left transition-colors
                                            ${alreadyAdded ? "opacity-50 cursor-default" : "hover:bg-hint/5 cursor-pointer"}`}
                                        >
                                            <div className="w-[30px] h-[30px] rounded-full bg-hint/10 overflow-hidden shrink-0">
                                                {user.pictureUrl && <img src={user.pictureUrl} alt="" className="w-full h-full object-cover" />}
                                            </div>
                                            <div className="flex flex-col gap-[1px] min-w-0 flex-1">
                                                <p className="text-lesson-small font-semibold text-text truncate">{user.name}</p>
                                                <p className="text-lesson-small text-hint truncate">@{user.username}</p>
                                            </div>
                                            {alreadyAdded && <CheckIcon className="w-[20px] h-[20px] text-accent shrink-0" />}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                <div className="flex flex-col gap-lessonG-regular">
                    <p className="text-lesson-small font-semibold text-hint select-none">
                        {t("AccessSettings.UsersWithAccess", { count: users.length })}
                    </p>

                    {isPending ? (
                        <p className="text-lesson-small text-hint select-none">{t("AccessSettings.Loading")}</p>
                    ) : users.length === 0 ? (
                        <p className="text-lesson-small text-hint select-none">{t("AccessSettings.NoUsers")}</p>
                    ) : (
                        <div className="grid grid-cols-2 gap-lessonG-regular">
                            {users.map((user) => (
                                <UserTile
                                    key={user.userId}
                                    user={user}
                                    onRemove={() => handleRemoveUser(user.userId)}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-lessonG-regular pt-[4px] border-t border-hint/10">
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="rounded-lesson-medium px-lessonCS-medium py-[8px]
                        text-lesson-default font-semibold text-hint border border-hint/25
                        hover:bg-hint/5 transition-colors"
                    >
                        {t("AccessSettings.Cancel")}
                    </button>
                    <button
                        type="button"
                        onClick={handleSaveClick}
                        disabled={!isDirty || isSaving}
                        className="rounded-lesson-medium px-lessonCS-medium py-[8px]
                        text-lesson-default font-semibold text-white bg-accent
                        hover:bg-accent/90 transition-colors disabled:opacity-40"
                    >
                        {isSaving ? t("AccessSettings.Saving") : t("AccessSettings.Save")}
                    </button>
                </div>
            </div>
        </div>
    );
}

type UserTileProps = {
    user: UsersAcessesResponse;
    onRemove: () => void;
};

function UserTile({ user, onRemove }: UserTileProps) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center gap-lessonG-regular rounded-lesson-medium 
        border border-hint/15 px-lessonSS-medium py-[10px]">
            <div className="w-[36px] h-[36px] rounded-full bg-hint/10 overflow-hidden shrink-0">
                {user.pictureUrl && <img src={user.pictureUrl} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="flex flex-col gap-[1px] min-w-0 flex-1">
                <p className="text-lesson-default font-semibold text-text truncate">{user.name}</p>
                <p className="text-lesson-small text-hint truncate">
                    @{user.username}
                    {user.addedAt && ` · ${t("AccessSettings.AddedAt", { date: DateFormatter.toNearest(user.addedAt) })}`}
                </p>
            </div>
            <button
                type="button"
                onClick={onRemove}
                className="flex items-center justify-center w-[22px] h-[22px] rounded-full 
                text-hint hover:text-error hover:bg-error/10 transition-colors shrink-0"
            >
                <CloseIcon className="w-[15px] h-[15px]" />
            </button>
        </div>
    );
}