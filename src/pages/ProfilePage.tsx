import { useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LessonList from "@components/LessonList";
import { LessonSortType } from "@api/dtos";
import { useProfileShortListLoader } from "@hooks/LessonsQueryHooks";
import { useGetUserInfoAsync } from "@hooks/UserQueryHools";

const SORT_OPTIONS: { value: LessonSortType; labelKey: string }[] = [
    { value: LessonSortType.Newest, labelKey: "Profile.Lessons.Sort.Newest" },
    { value: LessonSortType.Popular, labelKey: "Profile.Lessons.Sort.Popular" },
    { value: LessonSortType.Oldest, labelKey: "Profile.Lessons.Sort.Oldest" },
];

export default function ProfilePage() {
    const { t } = useTranslation();
    const { userId } = useParams<{ userId: string }>();

    const [sortType, setSortType] = useState<LessonSortType>(LessonSortType.Newest);

    const { data: user, isPending: isUserPending, isError: isUserError } = useGetUserInfoAsync(userId!);

    const { data: recentLessons, isPending: isRecentPending } = useProfileShortListLoader({
        userId: userId!,
        sortType,
        limit: 8,
    });

    if (isUserError) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <p className="text-lesson-default text-hint">{t("Profile.User.NotFound")}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background px-lessonCS-large py-lessonCS-large">
            <div className="max-w-[1100px] mx-auto flex flex-col gap-lessonG-large">
                <ProfileHeader
                    name={user?.name}
                    username={user?.username}
                    imageUrl={user?.imageUrl}
                    isLoading={isUserPending}
                />

                <div className="flex flex-col gap-lessonG-medium">
                    <div className="flex items-center justify-end">
                        <SortSwitcher value={sortType} onChange={setSortType} />
                    </div>

                    <LessonList
                        className="w-full"
                        title=""
                        lessonsList={recentLessons}
                        type="lesson"
                    />
                </div>
            </div>
        </div>
    );
}

type SortSwitcherProps = {
    value: LessonSortType;
    onChange: (value: LessonSortType) => void;
};

function SortSwitcher({ value, onChange }: SortSwitcherProps) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center gap-[3px] rounded-lesson-medium bg-hint/10 p-[3px]">
            {SORT_OPTIONS.map((option) => {
                const active = value === option.value;
                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        className={`select-none rounded-lesson-small px-lessonSS-medium py-[6px]
                        text-lesson-small font-semibold transition-colors
                        ${active ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                    >
                        {t(option.labelKey)}
                    </button>
                );
            })}
        </div>
    );
}

type ProfileHeaderProps = {
    name: string | undefined;
    username: string | undefined;
    imageUrl: string | undefined;
    isLoading: boolean;
};

function ProfileHeader({ name, username, imageUrl, isLoading }: ProfileHeaderProps) {
    return (
        <div className="bg-primary rounded-lesson-large shadow-default p-lessonCS-large flex items-center gap-lessonG-large">
            <div className="relative w-[96px] h-[96px] rounded-full bg-hint/10 overflow-hidden shrink-0">
                {isLoading ? (
                    <div className="w-full h-full animate-pulse bg-hint/15" />
                ) : imageUrl ? (
                    <img src={imageUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <PersonIcon className="w-[40px] h-[40px] text-hint" />
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-[4px]">
                {isLoading ? (
                    <>
                        <div className="h-[22px] w-[180px] rounded-lesson-small bg-hint/15 animate-pulse" />
                        <div className="h-[16px] w-[120px] rounded-lesson-small bg-hint/10 animate-pulse mt-[4px]" />
                    </>
                ) : (
                    <>
                        <h1 className="text-lesson-header font-bold text-text">
                            {name}
                        </h1>
                        <p className="text-lesson-default text-hint">
                            @{username}
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}

function PersonIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.7" />
            <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
    );
}