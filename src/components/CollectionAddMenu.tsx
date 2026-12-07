import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    AddableCollectionSourceType,
    type SearchAddableCollectionsRequest,
    type SearchAddableLessonRequest,
    type UpdateCollectionItemRequest,
} from "@api/dtos";
import type { UpdateCollectionImageRequest } from "@app-types/types";
import { useGlobalBuild } from "@contexts/GlobalContext";
import {
    useAddCollection, useAddToCollection, useCopyCollection, useRemoveFromCollection,
    useSubscribeCollection, useUnsubscribeCollection, useUpdateCollectionImage,
} from "@hooks/CollectionQueryHooks";
import { useSearchAddableCollecions, useSearchAddableLessons } from "@hooks/SearchQueryHooks";
import { LessonMeshCover, type LessonMeshCoverHandle } from "@components/CSSMeshGradients";
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH } from "@constants/length";
import Spinner from "@components/ui/Spinner";
import SearchIcon from "./icons/search";
import CheckIcon from "./icons/check";
import CloseIcon from "./icons/close";
import FolderIcon from "./icons/folder";
import { useQueryClient } from "@tanstack/react-query";

const SEARCH_TAKE = 8;
const SEARCH_DEBOUNCE_MS = 300;

type CollectionMode = "move" | "subscribe" | "copy" | "create";
type Mode = "lessons" | CollectionMode;

const COLLECTION_MODES: { id: CollectionMode; labelKey: string; hintKey: string }[] = [
    { id: "create", labelKey: "CollectionAddMenu.Columns.Create", hintKey: "CollectionAddMenu.Hints.Create" },
    { id: "move", labelKey: "CollectionAddMenu.Tabs.Move", hintKey: "CollectionAddMenu.Hints.Move" },
    { id: "subscribe", labelKey: "CollectionAddMenu.Tabs.Subscribe", hintKey: "CollectionAddMenu.Hints.Subscribe" },
    { id: "copy", labelKey: "CollectionAddMenu.Tabs.Copy", hintKey: "CollectionAddMenu.Hints.Copy" },
];

type Props = {
    targetCollectionId: string;
    onClose: () => void;
    className?: string;
};

export default function CollectionAddMenu({ targetCollectionId, onClose, className = "" }: Props) {
    const queryClient = useQueryClient();
    const { t } = useTranslation();
    const { addError, addSuccess } = useGlobalBuild();
    const imageGeneratorRef = useRef<LessonMeshCoverHandle>(null);

    const [mode, setMode] = useState<Mode>("lessons");
    const [lastCollectionMode, setLastCollectionMode] = useState<CollectionMode>("create");

    const [searchText, setSearchText] = useState("");
    const [debouncedText, setDebouncedText] = useState("");

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    const [pendingId, setPendingId] = useState<string | null>(null);
    const [localState, setLocalState] = useState<Record<string, boolean>>({});

    const { mutateAsync: addCollection } = useAddCollection(addError, addSuccess);
    const { mutateAsync: updateCollectionImage } = useUpdateCollectionImage(addError);
    const { mutateAsync: addToCollection } = useAddToCollection(addError);
    const { mutateAsync: removeFromCollection } = useRemoveFromCollection(addError);
    const { mutateAsync: subscribeToCollection } = useSubscribeCollection(addError);
    const { mutateAsync: unsubscribeFromCollection } = useUnsubscribeCollection(addError);
    const { mutateAsync: copyCollection } = useCopyCollection(addError);

    useEffect(() => {
        const timeout = setTimeout(() => setDebouncedText(searchText.trim()), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timeout);
    }, [searchText]);

    const isLessonsMode = mode === "lessons";
    const isCreateMode = mode === "create";
    const isCollectionsMode = !isLessonsMode;
    const isCollectionSearchMode = isCollectionsMode && !isCreateMode;

    const lessonsRequest: SearchAddableLessonRequest = useMemo(() => ({
        text: debouncedText,
        take: SEARCH_TAKE,
        targetCollectionId,
    }), [debouncedText, targetCollectionId]);

    const collectionsRequest: SearchAddableCollectionsRequest = useMemo(() => ({
        text: debouncedText,
        take: SEARCH_TAKE,
        targetCollectionId,
        sourceType: mode === "move"
            ? AddableCollectionSourceType.MyCollectionsToMove
            : AddableCollectionSourceType.InteractedCollections,
    }), [debouncedText, targetCollectionId, mode]);

    const { data: lessons, isPending: isLessonsPending } = useSearchAddableLessons(lessonsRequest, isLessonsMode);
    const { data: collections, isPending: isCollectionsPending } = useSearchAddableCollecions(collectionsRequest, isCollectionSearchMode);

    const isPending = isLessonsMode ? isLessonsPending : isCollectionsPending;
    const items = (isLessonsMode ? lessons : collections) ?? [];

    const stateKey = (id: string) => `${mode}:${id}`;

    const resolveAdded = (id: string, serverValue?: boolean | null) =>
        localState[stateKey(id)] ?? !!serverValue;

    const setLocal = (id: string, value: boolean) =>
        setLocalState(prev => ({ ...prev, [stateKey(id)]: value }));

    const handleModeChange = (next: Mode) => {
        if (next === mode) return;
        if (next !== "lessons") {
            setLastCollectionMode(next);
        }
        setMode(next);
        setSearchText("");
        setDebouncedText("");
    };

    const handleLessonClick = async (lessonId: string, added: boolean) => {
        if (added) {
            await removeFromCollection({ collectionId: targetCollectionId, lessonIds: [lessonId] });
            setLocal(lessonId, false);
        } else {
            await addToCollection({ collectionId: targetCollectionId, lessonIds: [lessonId] });
            setLocal(lessonId, true);
        }
    };

    const handleCollectionClick = async (collectionId: string, added: boolean) => {
        if (mode === "move") {
            if (added) return;
            await addToCollection({ collectionId: targetCollectionId, collectionIds: [collectionId] } as UpdateCollectionItemRequest);
            setLocal(collectionId, true);
            addSuccess(t("CollectionAddMenu.Success.Moved"));
        }

        if (mode === "subscribe") {
            if (added) {
                await unsubscribeFromCollection({ parentCollectionId: targetCollectionId, collectionId });
                setLocal(collectionId, false);
            } else {
                await subscribeToCollection({ parentCollectionId: targetCollectionId, collectionId });
                setLocal(collectionId, true);
            }
        }

        if (mode === "copy") {
            if (added) return;
            const copyId = await copyCollection(collectionId);
            await addToCollection({ collectionId: targetCollectionId, collectionIds: [copyId] } as UpdateCollectionItemRequest);
            setLocal(collectionId, true);
            addSuccess(t("CollectionAddMenu.Success.Copied"));
        }
    };

    const handleItemClick = async (id: string, added: boolean) => {
        if (pendingId) return;

        setPendingId(id);
        try {
            if (isLessonsMode) await handleLessonClick(id, added);
            else await handleCollectionClick(id, added);
        } catch {
            return;
        } finally {
            setPendingId(null);
        }
    };

    const handleCreate = async () => {
        if (isCreating) return;

        setIsCreating(true);
        try {
            const collectionId = await addCollection({
                title: title.trim(),
                description: description.trim() || null,
                parentId: targetCollectionId,
            });

            if (collectionId) {
                const imageFile = await imageGeneratorRef.current?.exportToWebp();
                if (imageFile) {
                    await updateCollectionImage({ collectionId, imageFile } as UpdateCollectionImageRequest);
                    await queryClient.invalidateQueries({ queryKey: ["collections", targetCollectionId] });
                }
            }

            setTitle("");
            setDescription("");
            setMode("lessons");
        } catch {
            return;
        } finally {
            setIsCreating(false);
        }
    };

    const actionLabel = (added: boolean) => {
        if (mode === "lessons") return added ? t("CollectionAddMenu.Actions.Remove") : t("CollectionAddMenu.Actions.Add");
        if (mode === "subscribe") return added ? t("CollectionAddMenu.Actions.Unsubscribe") : t("CollectionAddMenu.Actions.Subscribe");
        if (mode === "move") return added ? t("CollectionAddMenu.Actions.Inside") : t("CollectionAddMenu.Actions.Move");
        return added ? t("CollectionAddMenu.Actions.Copied") : t("CollectionAddMenu.Actions.Copy");
    };

    const isLocked = (added: boolean) => (mode === "move" || mode === "copy") && added;

    const currentHint = isLessonsMode
        ? "CollectionAddMenu.Hints.Lessons"
        : COLLECTION_MODES.find(m => m.id === mode)!.hintKey;

    return (
        <div className={`flex flex-col gap-lessonG-regular w-full bg-white rounded-large shadow-default p-lessonCS-large ${className}`}>
            <div className="flex flex-row items-start justify-between gap-lessonG-regular">
                <div className="flex flex-col gap-[2px]">
                    <p className="text-lesson-title font-semibold text-text select-none">{t("CollectionAddMenu.Title")}</p>
                    <p className="text-lesson-default text-hint select-none">{t(currentHint)}</p>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="flex items-center justify-center w-[28px] h-[28px] rounded-full shrink-0
                    text-hint hover:text-text hover:bg-hint/10 transition-colors">
                    <CloseIcon className="w-[14px] h-[14px]" />
                </button>
            </div>

            {/* 2 верхні вкладки: Уроки та Колекції (розгортається на 4 підрежими) */}
            <div className="flex flex-row gap-[3px] rounded-lesson-medium bg-hint/10 p-[3px]">
                <button
                    type="button"
                    onClick={() => handleModeChange("lessons")}
                    style={{ flexGrow: isCollectionsMode ? 0.65 : 1, flexBasis: 0 }}
                    className={`min-w-0 select-none rounded-lesson-small py-[7px] px-[6px] text-lesson-default font-semibold
                    transition-[flex-grow,background-color,color] duration-300 ease-in-out truncate
                    ${isLessonsMode ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                >
                    {t("CollectionAddMenu.Columns.Lessons")}
                </button>

                <div
                    style={{ flexGrow: isCollectionsMode ? 3.2 : 1, flexBasis: 0 }}
                    className="min-w-0 flex transition-[flex-grow] duration-300 ease-in-out"
                >
                    {!isCollectionsMode ? (
                        <button
                            type="button"
                            onClick={() => handleModeChange(lastCollectionMode)}
                            className="w-full min-w-0 select-none rounded-lesson-small py-[7px] px-[6px] text-lesson-default font-semibold
                            text-hint hover:text-text transition-colors truncate"
                        >
                            {t("CollectionAddMenu.Columns.Collections")}
                        </button>
                    ) : (
                        <div className="w-full grid grid-cols-4 gap-[3px]">
                            {COLLECTION_MODES.map(({ id, labelKey }) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => handleModeChange(id)}
                                    className={`min-w-0 select-none rounded-lesson-small py-[7px] px-[4px] text-lesson-default font-semibold
                                    transition-colors truncate
                                    ${mode === id ? "bg-primary text-accent shadow-sm" : "text-hint hover:text-text"}`}
                                >
                                    {t(labelKey)}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {isCreateMode ? (
                <div className="flex flex-col gap-lessonG-regular">
                    <LessonMeshCover ref={imageGeneratorRef} renderPreview={false} />

                    <input
                        type="text"
                        value={title}
                        maxLength={MAX_TITLE_LENGTH}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={t("CollectionAddMenu.Create.TitlePlaceholder")}
                        className="w-full rounded-lesson-medium border border-hint/20 bg-primary
                        px-lessonSS-medium py-[9px] text-lesson-default text-text
                        outline-none focus:border-accent/50 transition-colors placeholder:text-hint"
                    />
                    <textarea
                        value={description}
                        maxLength={MAX_DESCRIPTION_LENGTH}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder={t("CollectionAddMenu.Create.DescriptionPlaceholder")}
                        rows={4}
                        className="w-full resize-none rounded-lesson-medium border border-hint/20 bg-primary
                        px-lessonSS-medium py-[9px] text-lesson-default text-text
                        outline-none focus:border-accent/50 transition-colors placeholder:text-hint"
                    />

                    <div className="flex items-center justify-between gap-lessonG-regular">
                        <p className="text-[11px] text-hint select-none">{t("CollectionAddMenu.Create.EmptyHint")}</p>
                        <button
                            type="button"
                            onClick={handleCreate}
                            disabled={isCreating}
                            className="flex items-center gap-[6px] rounded-lesson-medium bg-accent px-lessonCS-small py-[7px]
                            text-lesson-small font-semibold text-white hover:bg-accent/90 transition-colors disabled:opacity-50 shrink-0"
                        >
                            {isCreating && <Spinner className="w-[12px] h-[12px] text-white" />}
                            {t("CollectionAddMenu.Create.Button")}
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    <div className="relative">
                        <SearchIcon className="absolute left-[12px] top-1/2 -translate-y-1/2 w-[15px] h-[15px] text-hint" />
                        <input
                            type="text"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            placeholder={t("CollectionAddMenu.SearchPlaceholder")}
                            className="w-full rounded-lesson-medium border border-hint/20 bg-primary
                            pl-[36px] pr-lessonSS-medium py-[10px] text-lesson-default text-text
                            outline-none focus:border-accent/50 transition-colors placeholder:text-hint"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-[6px] min-h-[56px]">
                        {isPending && (
                            <p className="col-span-2 text-lesson-small text-hint select-none px-[4px] py-[6px]">{t("CollectionAddMenu.Searching")}</p>
                        )}

                        {!isPending && items.length === 0 && (
                            <p className="col-span-2 text-lesson-small text-hint select-none px-[4px] py-[6px]">{t("CollectionAddMenu.NoResults")}</p>
                        )}

                        {!isPending && isLessonsMode && lessons?.map((lesson) => {
                            const added = resolveAdded(lesson.id, lesson.isAdded);
                            return (
                                <Row
                                    key={lesson.id}
                                    title={lesson.title}
                                    subtitle={`${lesson.cardsCount} ${t("CollectionAddMenu.Cards")}`}
                                    imageUrl={lesson.imageUrl}
                                    fallbackIcon={false}
                                    added={added}
                                    pending={pendingId === lesson.id}
                                    disabled={!!pendingId}
                                    locked={false}
                                    actionLabel={actionLabel(added)}
                                    onClick={() => handleItemClick(lesson.id, added)}
                                />
                            );
                        })}

                        {!isPending && isCollectionSearchMode && collections?.map((collection) => {
                            const added = resolveAdded(collection.id, collection.isAdded);
                            const subtitle = [
                                collection.lessonCount > 0 ? `${collection.lessonCount} ${t("CollectionAddMenu.Lessons")}` : null,
                                collection.collectionCount > 0 ? `${collection.collectionCount} ${t("CollectionAddMenu.Collections")}` : null,
                            ].filter(Boolean).join(" · ");

                            return (
                                <Row
                                    key={collection.id}
                                    title={collection.title}
                                    subtitle={subtitle}
                                    imageUrl={collection.imageUrl}
                                    fallbackIcon
                                    added={added}
                                    pending={pendingId === collection.id}
                                    disabled={!!pendingId || isLocked(added)}
                                    locked={isLocked(added)}
                                    actionLabel={actionLabel(added)}
                                    onClick={() => handleItemClick(collection.id, added)}
                                />
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}

type RowProps = {
    title: string;
    subtitle: string;
    imageUrl?: string | null;
    fallbackIcon: boolean;
    added: boolean;
    pending: boolean;
    disabled: boolean;
    locked: boolean;
    actionLabel: string;
    onClick: () => void;
};

function Row({ title, subtitle, imageUrl, fallbackIcon, added, pending, disabled, locked, actionLabel, onClick }: RowProps) {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            className={`flex items-center gap-lessonG-regular rounded-lesson-medium border px-lessonSS-medium py-[8px]
            text-left transition-colors
            ${added ? "border-accent/25 bg-accent/5" : "border-hint/15 hover:bg-text/5"}
            ${locked ? "cursor-default" : "cursor-pointer"}
            ${disabled && !pending && !locked ? "opacity-50" : ""}`}
        >
            <div className="relative flex items-center justify-center w-[40px] h-[40px] rounded-lesson-small bg-hint/10 text-hint overflow-hidden shrink-0">
                {imageUrl
                    ? <img src={imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    : fallbackIcon && <FolderIcon className="w-[18px] h-[18px]" />}
            </div>

            <div className="flex flex-col gap-[1px] min-w-0 flex-1">
                <p className="text-lesson-default font-semibold text-text truncate">{title}</p>
                {subtitle && <p className="text-lesson-small text-hint truncate">{subtitle}</p>}
            </div>

            {pending ? (
                <Spinner className="w-[14px] h-[14px] text-accent shrink-0" />
            ) : (
                <span className={`flex items-center gap-[4px] rounded-full px-[10px] py-[3px] text-[11px] font-semibold shrink-0
                ${added ? "bg-accent/10 text-accent" : "bg-hint/10 text-text/70"}`}>
                    {added && locked && <CheckIcon className="w-[10px] h-[10px]" />}
                    {actionLabel}
                </span>
            )}
        </button>
    );
}