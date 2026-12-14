import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
    useSearchLessons, useSearchTopics, useSearchTags, useSearchUsers, useSearchCollocations,
    useSearchCollections,
} from "@hooks/SearchQueryHooks";
import type {
    SearchRequest, TopicSearchResponse, TagSearchResponse,
    ProfileUserInfoResponse, CardForSearchResponse,
    ShortUserInfoResponse,
} from "@api/dtos";
import TextInputDefault from "@components/ui/TextInputDefault";
import SearchIcon from "@components/icons/search";
import Spinner from "@components/ui/Spinner";
import LessonOnList from "@components/LessonOnList";
import AudioButton from "@components/AudioButton";
import { DateFormatter } from "@utils/DateFormatter";
import FolderIcon from "./icons/folder";
import CollectionOnList from "./CollectionOnList";
import CardContentRenderer from "./CardContentRenderer";

type CategoryKey = "lessons" | "collections" | "topics" | "tags" | "users" | "collocations";

type CategoryConfig = {
    key: CategoryKey;
    labelKey: string;
    Icon: React.ComponentType<{ className?: string }>;
};

const CATEGORIES: CategoryConfig[] = [
    { key: "lessons", labelKey: "Search.Categories.Lessons", Icon: BookIcon },
    { key: "collections", labelKey: "Search.Categories.Collections", Icon: FolderIcon },
    { key: "topics", labelKey: "Search.Categories.Topics", Icon: HashIcon },
    { key: "tags", labelKey: "Search.Categories.Tags", Icon: TagIcon },
    { key: "users", labelKey: "Search.Categories.Users", Icon: UserIcon },
    { key: "collocations", labelKey: "Search.Categories.Collocations", Icon: LayersIcon },
];

type SubmittedState = {
    text: string;
    categories: Set<CategoryKey>;
    interactedOnly: boolean;
};

type Props = {
    className?: string;
};

export default function SearchBox({ className = "" }: Props) {
    const { t } = useTranslation();
    const containerRef = useRef<HTMLDivElement>(null);

    const [isOpen, setIsOpen] = useState(false);
    const [text, setText] = useState("");
    const [categories, setCategories] = useState<Set<CategoryKey>>(new Set(["lessons"]));
    const [interactedOnly, setInteractedOnly] = useState(false);
    const [submitted, setSubmitted] = useState<SubmittedState | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const allSelected = categories.size === CATEGORIES.length;

    const toggleCategory = (key: CategoryKey) => {
        setCategories(prev => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    const toggleAll = () => {
        setCategories(allSelected ? new Set() : new Set(CATEGORIES.map(c => c.key)));
    };

    const canSearch = text.trim().length > 0 && categories.size > 0;

    const runSearch = () => {
        if (!canSearch) return;
        setSubmitted({ text: text.trim(), categories: new Set(categories), interactedOnly });
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            e.preventDefault();
            runSearch();
        }
    };

    const buildRequest = (take: number): SearchRequest => ({
        text: submitted?.text ?? "",
        interactedOnly: submitted?.interactedOnly ?? false,
        take,
    });

    const lessonsRequest = useMemo(() => buildRequest(6), [submitted]);
    const topicsRequest = useMemo(() => buildRequest(8), [submitted]);
    const tagsRequest = useMemo(() => buildRequest(10), [submitted]);
    const usersRequest = useMemo(() => buildRequest(6), [submitted]);
    const collocationsRequest = useMemo(() => buildRequest(6), [submitted]);
    const collectionsRequest = useMemo(() => buildRequest(6), [submitted]);

    const isSubmitted = submitted !== null;
    const has = (key: CategoryKey) => isSubmitted && submitted!.categories.has(key);

    const lessonsQuery = useSearchLessons(lessonsRequest, has("lessons"));
    const topicsQuery = useSearchTopics(topicsRequest, has("topics"));
    const tagsQuery = useSearchTags(tagsRequest, has("tags"));
    const usersQuery = useSearchUsers(usersRequest, has("users"));
    const collocationsQuery = useSearchCollocations(collocationsRequest, has("collocations"));
    const collectionsQuery = useSearchCollections(collectionsRequest, has("collections"));

    const activeSectionsCount = [
        has("lessons"), has("collections"), has("topics"), has("tags"), has("users"), has("collocations"),
    ].filter(Boolean).length;

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <TextInputDefault
                icon={SearchIcon}
                className="w-full h-full text-[1.1vw] rounded-large"
                placeholder={t("Cap.TextInput")}
                value={text}
                onChange={setText}
                onFocus={() => setIsOpen(true)}
                onKeyDown={handleKeyDown}
            />

            {isOpen && (
                <div className="absolute left-0 top-[calc(100%+0.8vw)] z-50 w-[62vw] max-w-[980px]
                bg-primary rounded-large shadow-default border border-hint/10 p-cardSpacing-large
                flex flex-col gap-homeGap-large max-h-[78vh] overflow-hidden">

                    <div className="flex flex-col gap-homeGap-regular shrink-0">
                        <div className="flex items-center justify-between gap-homeGap-medium">
                            <p className="text-home-small font-semibold text-hint uppercase tracking-wide select-none shrink-0">
                                {t("Search.SearchIn")}
                            </p>

                            <div className="flex flex-wrap items-center gap-homeGap-small flex-1">
                                {CATEGORIES.map(({ key, labelKey, Icon }) => {
                                    const active = categories.has(key);
                                    return (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() => toggleCategory(key)}
                                            className={`flex items-center gap-[6px] rounded-large px-cardSpacing-small py-[6px]
                                            text-home-small font-medium select-none transition-colors border
                                            ${active
                                                    ? "bg-accent/8 text-accent border-accent/40"
                                                    : "bg-transparent text-hint border-hint/20 hover:bg-hint/5"}`}
                                        >
                                            <CheckboxDot checked={active} />
                                            <Icon className="w-[13px] h-[13px]" />
                                            {t(labelKey)}
                                        </button>
                                    );
                                })}
                            </div>
                            <button
                                type="button"
                                onClick={toggleAll}
                                className="flex items-center gap-[4px] text-home-small font-semibold text-accent hover:opacity-80 select-none">
                                <CheckIcon className="w-[12px] h-[12px]" />
                                {allSelected ? t("Search.DeselectAll") : t("Search.SelectAll")}
                            </button>
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-[8px] cursor-pointer select-none shrink-0">
                                <span className="text-home-small text-text/70">
                                    {t("Search.InteractedOnly")}
                                </span>
                                <ToggleSwitch checked={interactedOnly} onChange={setInteractedOnly} />
                            </label>


                            <button
                                type="button"
                                onClick={runSearch}
                                disabled={!canSearch}
                                className="flex items-center gap-[8px] rounded-large bg-accent px-cardSpacing-medium py-[8px]
                                text-home-small font-semibold text-white transition-opacity
                                hover:opacity-90 disabled:opacity-40 rounded-large"
                            >
                                <SearchIcon className="w-[13px] h-[13px]" />
                                {t("Search.SearchButton")}
                            </button>
                        </div>
                    </div>

                    {isSubmitted && (
                        <div className="flex flex-col gap-homeGap-large overflow-y-auto pr-[6px] border-t border-hint/10 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                            {has("lessons") && <LessonsSection query={lessonsQuery} />}
                            {has("collections") && <CollectionsSection query={collectionsQuery} />}
                            {has("topics") && <TopicsSection query={topicsQuery} />}
                            {has("tags") && <TagsSection query={tagsQuery} />}
                            {has("users") && <UsersSection query={usersQuery} onUserClick={() => setIsOpen(false)} />}
                            {has("collocations") && <CollocationsSection query={collocationsQuery} />}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/* ---------- Shared bits ---------- */



function SectionHeader({
    titleKey,
    Icon,
    isPending,
}: {
    titleKey: string;
    Icon: React.ComponentType<{ className?: string }>;
    isPending: boolean;
}) {
    const { t } = useTranslation();
    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-[6px]">
                <Icon className="w-[14px] h-[14px] text-accent" />
                <p className="text-home-default font-semibold text-text select-none">{t(titleKey)}</p>
                {isPending && <Spinner className="w-[13px] h-[13px] text-accent" />}
            </div>
        </div>
    );
}

function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            type="button"
            onClick={() => onChange(!checked)}
            className={`relative flex h-[22px] w-[38px] items-center rounded-full transition-colors duration-200
            ${checked ? "bg-accent" : "bg-hint/30"}`}
        >
            <span
                className={`absolute h-[16px] w-[16px] rounded-full bg-white shadow-sm transition-transform duration-200
                ${checked ? "translate-x-[19px]" : "translate-x-[3px]"}`}
            />
        </button>
    );
}

function CheckboxDot({ checked }: { checked: boolean }) {
    return (
        <span
            className={`flex items-center justify-center w-[14px] h-[14px] rounded-[4px] border transition-colors
            ${checked ? "bg-accent border-accent" : "border-hint/40"}`}
        >
            {checked && <CheckIcon className="w-[9px] h-[9px] text-white" />}
        </span>
    );
}

function EmptyState() {
    const { t } = useTranslation();
    return (
        <p className="text-home-small text-hint select-none py-[6px]">
            {t("Search.NoResults")}
        </p>
    );
}

/* ---------- Sections ---------- */

function LessonsSection({ query }: { query: ReturnType<typeof useSearchLessons> }) {
    const lessons = query.data ?? [];

    return (
        <div className="flex flex-col gap-homeGap-medium">
            <SectionHeader titleKey="Search.Categories.Lessons" Icon={BookIcon} isPending={query.isPending} />
            {!query.isPending && lessons.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="flex gap-homeGap-medium overflow-x-auto pb-[4px]
                [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {lessons.map((lesson) => (
                        <LessonOnList key={lesson.id} lessonsList={lesson} className="min-w-[260px]! h-[220px]! shrink-0" />
                    ))}
                </div>
            )}
        </div>
    );
}

function CollectionsSection({ query }: { query: ReturnType<typeof useSearchCollections> }) {
    const collections = query.data ?? [];

    return (
        <div className="flex flex-col gap-homeGap-medium">
            <SectionHeader titleKey="Search.Categories.Collections" Icon={FolderIcon} isPending={query.isPending} />
            {!query.isPending && collections.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="flex gap-homeGap-medium overflow-x-auto pb-[4px]
                [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {collections.map((collection) => (
                        <CollectionOnList
                            key={collection.id}
                            collection={collection}
                            className="min-w-[260px]! w-[260px]! shrink-0"
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

function TopicsSection({ query }: { query: ReturnType<typeof useSearchTopics> }) {
    const { t } = useTranslation();
    const topics = query.data ?? [];

    return (
        <div className="flex flex-col gap-homeGap-medium">
            <SectionHeader titleKey="Search.Categories.Topics" Icon={HashIcon} isPending={query.isPending} />
            {!query.isPending && topics.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="grid grid-cols-4 gap-homeGap-regular">
                    {topics.map((topic: TopicSearchResponse) => (
                        <div
                            key={topic.id}
                            className="flex flex-col gap-[6px] rounded-large border border-hint/12 p-cardSpacing-small
                            hover:border-accent/30 hover:bg-accent/[0.03] transition-colors cursor-pointer"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-home-default font-semibold text-text truncate">{topic.text}</p>
                                <span className="text-[11px] font-semibold text-accent bg-accent/10 rounded-full px-[7px] py-[2px] shrink-0">
                                    {topic.usesTotal}
                                </span>
                            </div>
                            {/* TODO: TopicSearchResponse не містить опису — додати поле на бекенді, коли буде готове */}
                            <p className="text-[11px] text-hint italic">{t("Search.PlaceholderDescription")}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function TagsSection({ query }: { query: ReturnType<typeof useSearchTags> }) {
    const tags = query.data ?? [];

    return (
        <div className="flex flex-col gap-homeGap-medium">
            <SectionHeader titleKey="Search.Categories.Tags" Icon={TagIcon} isPending={query.isPending} />
            {!query.isPending && tags.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="flex flex-wrap gap-homeGap-small">
                    {tags.map((tag: TagSearchResponse) => (
                        <span
                            key={tag.id}
                            className="flex items-center gap-[6px] rounded-large border border-accent/25 bg-accent/5
                            px-cardSpacing-small py-[7px] text-home-small font-semibold text-accent select-none
                            hover:bg-accent/10 transition-colors cursor-pointer"
                        >
                            #{tag.text}
                            <span className="text-[11px] font-semibold text-accent/70">{tag.usesTotal}</span>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

function UsersSection({ query, onUserClick }: { query: ReturnType<typeof useSearchUsers>; onUserClick: () => void; }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const users = query.data ?? [];

    return (
        <div className="flex flex-col gap-homeGap-medium">
            <SectionHeader titleKey="Search.Categories.Users" Icon={UserIcon} isPending={query.isPending} />
            {!query.isPending && users.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="grid grid-cols-4 gap-homeGap-regular">
                    {users.map((user: ShortUserInfoResponse) => (
                        <div
                            key={user.username}
                            onClick={() => {
                                onUserClick();
                                navigate(`/profile/${user.id}`);
                            }}
                            className="flex items-center gap-cardSpacing-small rounded-large border border-hint/12 p-cardSpacing-small
                            hover:border-accent/30 hover:bg-accent/[0.03] transition-colors cursor-pointer"
                        >
                            <div className="w-[36px] h-[36px] rounded-full bg-hint/10 overflow-hidden shrink-0">
                                {user.pictureUrl && <img src={user.pictureUrl} alt="" className="w-full h-full object-cover" />}
                            </div>
                            <div className="flex flex-col gap-[2px] min-w-0">
                                <p className="text-home-default font-semibold text-text truncate">{user.name}</p>
                                {/* TODO: ProfileUserInfoResponse не містить активності/статистики — додати поле, коли буде готове */}
                                <p className="text-[11px] text-hint italic">{t("Search.PlaceholderActivity")}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function CollocationsSection({ query }: { query: ReturnType<typeof useSearchCollocations> }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const items = query.data ?? [];

    return (
        <div className="flex flex-col gap-homeGap-medium">
            <SectionHeader titleKey="Search.Categories.Collocations" Icon={LayersIcon} isPending={query.isPending} />
            {!query.isPending && items.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="grid grid-cols-4 gap-homeGap-regular">
                    {items.map((item: CardForSearchResponse, i: number) => {
                        const clickable = item.hasStatistic && !!item.lessonId;
                        const audioUrl = (item.card as any).termAudioUrl as string | null | undefined;
                        const hasDeadlineProgress = item.deadlineProgressPercent != null;
                        const hasFooter = item.hasStatistic && (!!item.due || hasDeadlineProgress);

                        return (
                            <div
                                key={item.card.id ?? i}
                                onClick={() => clickable && navigate(`/lessons/${item.lessonId}`)}
                                className={`h-full flex flex-col gap-[6px] rounded-large border border-hint/12 p-cardSpacing-small
                                transition-colors ${clickable ? "cursor-pointer hover:border-accent/30 hover:bg-accent/[0.03]" : ""}`}
                            >
                                <div className="flex items-start justify-between gap-[6px]">
                                    <div className="min-w-0 flex-1">
                                        <CardContentRenderer
                                            text={item.card.term ?? ""}
                                            className="text-home-default font-semibold text-text break-words"
                                        />
                                    </div>
                                    {audioUrl && <div className="shrink-0"><AudioButton src={audioUrl} /></div>}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <CardContentRenderer
                                        text={item.card.definition ?? ""}
                                        className="text-[12px]! text-hint leading-normal!"
                                    />
                                </div>

                                {hasFooter && (
                                    <div className="mt-auto flex flex-col gap-[3px] pt-[4px] border-t border-hint/10">
                                        {item.due && (
                                            <p className="text-[11px] text-hint">
                                                {t("Search.Collocation.Next")}: {DateFormatter.toNearest(item.due)}
                                            </p>
                                        )}
                                        {hasDeadlineProgress && (
                                            <div className="flex items-center gap-[6px] mt-[2px]">
                                                <div className="flex-1 h-[4px] rounded-full bg-hint/15 overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-accent"
                                                        style={{ width: `${item.deadlineProgressPercent}%` }}
                                                    />
                                                </div>
                                                <span className="text-[10px] font-semibold text-accent">
                                                    {item.deadlineProgressPercent}%
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
/* ---------- Icons ---------- */

function BookIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2V4.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M4 17.5A1.5 1.5 0 0 1 5.5 16H20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
    );
}

function HashIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M4 9h16M4 15h16M10 3 7 21M17 3l-3 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function TagIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M20.5 12.5 12 21l-9-9 8.5-8.5H20a1 1 0 0 1 1 1v7.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="16" cy="8" r="1.3" fill="currentColor" />
        </svg>
    );
}

function UserIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.6" />
            <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
    );
}

function LayersIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2 2 7l10 5 10-5-10-5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M2 17l10 5 10-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function CheckIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}