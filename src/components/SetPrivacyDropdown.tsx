import { useState, useRef, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";

import ArrowShortIcon from "@components/icons/arrowShort";
import SimpleButton from "@components/ui/SimpleButton";
import { PrivacyType, type ProfileUserInfoResponse, type SearchRequest, type ShortUserInfoResponse } from "@api/dtos";
import { privacyIcon } from "@utils/UiHelper";
import { useSearchUsers } from "@hooks/SearchQueryHooks";
import { MAX_PASSWORD_LENGTH } from "@constants/length";
import VisibleIcon from "./icons/visible";
import InvisibleIcon from "./icons/invisible";
import CheckIcon from "./icons/check";
import CloseIcon from "./icons/close";

const OPTIONS = [
    { value: PrivacyType.Public, icon: privacyIcon(PrivacyType.Public), title: "Public", description: "PublicDescription" },
    { value: PrivacyType.Private, icon: privacyIcon(PrivacyType.Private), title: "Private", description: "PrivateDescription" },
    { value: PrivacyType.ByLink, icon: privacyIcon(PrivacyType.ByLink), title: "ByLink", description: "ByLinkDescription" },
    { value: PrivacyType.ByPassword, icon: privacyIcon(PrivacyType.ByPassword), title: "ByPassword", description: "ByPasswordDescription" },
    { value: PrivacyType.ByUsername, icon: privacyIcon(PrivacyType.ByUsername), title: "ByUsername", description: "ByUsernameDescription" },
];

const USER_SEARCH_TAKE = 4;

type Props = {
    value?: PrivacyType;
    onChange?: (value: PrivacyType) => void;
    password?: string;
    setPassword?: (value: string) => void;
    userNames?: ShortUserInfoResponse[];
    setUserNames?: (value: ShortUserInfoResponse[]) => void;
    className?: string;
}

export default function SetPrivacyDropdown({
    value = PrivacyType.Public,
    onChange,
    password = "",
    setPassword,
    userNames = [],
    setUserNames,
    className = "",
}: Props) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isUserSearchOpen, setIsUserSearchOpen] = useState(false);
    const [isAddedListOpen, setIsAddedListOpen] = useState(false);
    const [userSearchText, setUserSearchText] = useState("");

    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
                setIsUserSearchOpen(false);
                setIsAddedListOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    useEffect(() => {
        if (value !== PrivacyType.ByUsername) {
            setIsUserSearchOpen(false);
            setIsAddedListOpen(false);
        }
    }, [value]);

    const current = OPTIONS.find((o) => o.value === value) ?? OPTIONS[1];
    const CurrentIcon = current.icon;

    const userSearchRequest: SearchRequest = useMemo(() => ({
        text: userSearchText.trim(),
        take: USER_SEARCH_TAKE,
    }), [userSearchText]);

    const { data: foundUsers, isPending: isUsersPending } = useSearchUsers(
        userSearchRequest,
        userSearchText.trim().length > 0
    );

    const addedIds = useMemo(() => new Set(userNames.map(u => u.id)), [userNames]);

    const handleAddUser = (user: ShortUserInfoResponse) => {
        if (addedIds.has(user.id)) handleRemoveUser(user.id);
        else setUserNames?.([...userNames, user]);
    };

    const handleRemoveUser = (userId: string) => {
        setUserNames?.(userNames.filter(u => u.id !== userId));
    };

    return (
        <div className={`relative ${className}`} ref={ref}>
            <SimpleButton
                className="rounded-[0.8cqw]! px-[1.5cqw]! h-[4.5cqw] text-addLesson-title! gap-[1cqw]"
                onClick={() => setOpen((prev) => !prev)}
            >
                <CurrentIcon className="w-[2cqw] h-[2cqw]" />
                <p className="text-addLesson-small font-semibold">
                    {t(`AddLesson.Privacy.${current.title}`)}
                </p>
                <ArrowShortIcon className={`w-auto h-[3.7cqw] transition-transform duration-200 ${open ? "rotate-90" : "rotate-270"}`} />
            </SimpleButton>

            <div
                className={`absolute right-0 top-[calc(100%+0.8cqw)] w-[33cqw] min-w-[280px] z-20
                rounded-[1.2cqw] bg-primary shadow-default p-[1.2cqw] flex flex-col gap-[0.8cqw]
                origin-top-right transition-all duration-200
                ${open ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"}`}
            >
                <p className="select-none text-hint font-default font-semibold text-addLesson-small px-[0.4cqw]">
                    {t("AddLesson.Privacy.Title")}
                </p>

                {OPTIONS.map(({ value: optValue, icon: Icon, title: _title, description: _description }) => {
                    const selected = optValue === value;

                    return (
                        <div key={optValue} className="flex flex-col gap-[0.6cqw]">
                            <button
                                type="button"
                                onClick={() => {
                                    onChange?.(optValue);
                                    if (optValue === PrivacyType.ByUsername) setIsUserSearchOpen(true);
                                }}
                                className="flex flex-row items-center gap-[1cqw] p-[0.8cqw] rounded-[0.8cqw]
                                hover:bg-secondary/40 transition-colors text-left"
                            >
                                <Icon className="w-[2cqw] h-[2cqw] text-text shrink-0" />
                                <div className="flex flex-col gap-[0.1cqw] flex-1">
                                    <p className="select-none font-default font-semibold text-addLesson-default text-text">
                                        {t(`AddLesson.Privacy.${_title}`)}
                                    </p>
                                    <p className="select-none font-default font-normal text-addLesson-small text-hint">
                                        {t(`AddLesson.Privacy.${_description}`)}
                                    </p>
                                </div>
                                <span
                                    className={`w-[1.4cqw] h-[1.4cqw] min-w-[16px] min-h-[16px] rounded-full border-2 shrink-0
                                    flex items-center justify-center transition-colors
                                    ${selected ? "border-accent" : "border-hint/50"}`}
                                >
                                    {selected && <span className="w-[0.7cqw] h-[0.7cqw] min-w-[8px] min-h-[8px] rounded-full bg-accent" />}
                                </span>
                            </button>

                            {optValue === PrivacyType.ByPassword && (
                                <div className={`overflow-hidden transition-all duration-300 ease-in-out
                                ${selected ? "max-h-[6cqw] opacity-100" : "max-h-0 opacity-0"}`}>
                                    <div className="px-[0.8cqw] pb-[0.4cqw]">
                                        <div className="relative">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                value={password}
                                                onChange={(e) => setPassword?.(e.target.value)}
                                                placeholder={t("AddLesson.Privacy.PasswordPlaceholder")}
                                                className="w-full rounded-[0.7cqw] border border-hint/30 focus:border-accent/50
                                                bg-primary pl-[1cqw] pr-[3cqw] py-[0.7cqw] font-default text-addLesson-small
                                                text-text placeholder:text-hint outline-none transition-colors"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(v => !v)}
                                                className="absolute right-[0.5cqw] top-1/2 -translate-y-1/2 flex items-center justify-center
                                                w-[1.8cqw] h-[1.8cqw] rounded-[0.5cqw] text-hint hover:text-accent hover:bg-accent/10 transition-colors"
                                            >
                                                {showPassword
                                                    ? <VisibleIcon className="w-[1.5cqw] h-[1.5cqw]" />
                                                    : <InvisibleIcon className="w-[1.5cqw] h-[1.5cqw]" />}
                                            </button>
                                        </div>
                                        {password.length > MAX_PASSWORD_LENGTH - 3 && (
                                            <p className={`select-none font-default text-addLesson-small text-end mt-[0.3cqw] ${password.length > MAX_PASSWORD_LENGTH ? "text-error animate-shake" : "text-hint"}`}>
                                                {password.length}/{MAX_PASSWORD_LENGTH}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {optValue === PrivacyType.ByUsername && (
                                <div className={`overflow-hidden transition-all duration-300 ease-in-out
                                ${selected ? "max-h-[3.5cqw] opacity-100" : "max-h-0 opacity-0"}`}>
                                    <div className="flex items-center justify-between px-[0.8cqw] pb-[0.4cqw]">
                                        <button
                                            type="button"
                                            onClick={() => { setIsAddedListOpen(false); setIsUserSearchOpen(v => !v); }}
                                            className="text-addLesson-small font-semibold text-accent hover:opacity-80"
                                        >
                                            {isUserSearchOpen ? t("AddLesson.Privacy.HideSearch") : t("AddLesson.Privacy.AddUsers")}
                                        </button>
                                        {userNames.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => { setIsAddedListOpen(v => !v); setIsUserSearchOpen(false); }}
                                                className="text-addLesson-small font-semibold text-hint hover:text-text"
                                            >
                                                {t("AddLesson.Privacy.ViewAdded", { count: userNames.length })}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {value === PrivacyType.ByUsername && isUserSearchOpen && (
                <div
                    className="absolute right-[calc(190%+0.8cqw)] top-[calc(100%+0.8cqw)] w-[24cqw] min-w-[240px] z-20
                    rounded-[1.2cqw] bg-primary shadow-default p-[1cqw] flex flex-col gap-[0.8cqw]"
                >
                    <p className="select-none text-hint font-default font-semibold text-addLesson-small px-[0.2cqw]">
                        {t("AddLesson.Privacy.SearchUsersTitle")}
                    </p>

                    <input
                        type="text"
                        value={userSearchText}
                        onChange={(e) => setUserSearchText(e.target.value)}
                        placeholder={t("AddLesson.Privacy.SearchUsersPlaceholder")}
                        autoFocus
                        className="w-full rounded-[0.7cqw] border border-hint/30 focus:border-accent/50
                        bg-primary px-[1cqw] py-[0.7cqw] font-default text-addLesson-small
                        text-text placeholder:text-hint outline-none transition-colors"
                    />

                    <div className="flex flex-col gap-[0.4cqw] min-h-[2cqw]">
                        {isUsersPending && userSearchText.trim().length > 0 && (
                            <p className="select-none text-addLesson-small text-hint px-[0.2cqw]">
                                {t("AddLesson.Privacy.Searching")}
                            </p>
                        )}

                        {!isUsersPending && userSearchText.trim().length > 0 && (foundUsers?.length ?? 0) === 0 && (
                            <p className="select-none text-addLesson-small text-hint px-[0.2cqw]">
                                {t("AddLesson.Privacy.NoUsersFound")}
                            </p>
                        )}

                        {foundUsers?.map((user) => {
                            const alreadyAdded = addedIds.has(user.id);
                            return (
                                <button
                                    key={user.id}
                                    type="button"
                                    onClick={() => handleAddUser(user)}
                                    className={`flex items-center gap-[0.7cqw] rounded-[0.7cqw] p-[0.5cqw] text-left transition-colors
                                    ${alreadyAdded ? "opacity-50 cursor-default" : "hover:bg-secondary/40 cursor-pointer"}`}
                                >
                                    <div className="w-[2cqw] h-[2cqw] min-w-[30px] min-h-[30px] rounded-full bg-hint/10 overflow-hidden shrink-0">
                                        {user.pictureUrl && <img src={user.pictureUrl} alt="" className="w-full h-full object-cover" />}
                                    </div>
                                    <div className="flex flex-col gap-[0.05cqw] min-w-0 flex-1">
                                        <p className="text-addLesson-small font-semibold text-text truncate">{user.name}</p>
                                        <p className="text-[1cqw] text-hint truncate">@{user.username}</p>
                                    </div>
                                    {alreadyAdded && (
                                        <CheckIcon className="w-[2cqw] h-[2cqw] text-accent shrink-0" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {value === PrivacyType.ByUsername && isAddedListOpen && (
                <div
                    className="absolute right-[calc(190%+0.8cqw)] top-[calc(100%+0.8cqw)] w-[24cqw] min-w-[240px] z-20
                    rounded-[1.2cqw] bg-primary shadow-default p-[1cqw] flex flex-col gap-[0.8cqw]"
                >
                    <div className="flex items-center justify-between px-[0.2cqw]">
                        <p className="select-none text-hint font-default font-semibold text-addLesson-small">
                            {t("AddLesson.Privacy.AddedUsersTitle", { count: userNames.length })}
                        </p>
                        <button
                            type="button"
                            onClick={() => setIsAddedListOpen(false)}
                            className="text-addLesson-small font-semibold text-accent hover:opacity-80"
                        >
                            {t("AddLesson.Privacy.Close")}
                        </button>
                    </div>

                    <div className="flex flex-col gap-[0.4cqw] max-h-[16cqw] overflow-y-auto">
                        {userNames.map((user) => (
                            <div
                                key={user.id}
                                className="flex items-center gap-[0.7cqw] rounded-[0.7cqw] p-[0.5cqw] hover:bg-secondary/40 transition-colors"
                            >
                                <div className="w-[3cqw] h-[3cqw] min-w-[30px] min-h-[30px] rounded-full bg-hint/10 overflow-hidden shrink-0">
                                    {user.pictureUrl && <img src={user.pictureUrl} alt="" className="w-full h-full object-cover" />}
                                </div>
                                <div className="flex flex-col gap-[0.05cqw] min-w-0 flex-1">
                                    <p className="text-addLesson-small font-semibold text-text truncate">{user.name}</p>
                                    <p className="text-addLesson-small text-hint truncate">@{user.username}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleRemoveUser(user.id)}
                                    className="flex items-center justify-center w-[1.6cqw] h-[1.6cqw] rounded-full
                                    text-hint hover:text-error hover:bg-error/10 transition-colors shrink-0"
                                >
                                    <CloseIcon className="w-[1.5cqw] h-[1.5cqw]" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
