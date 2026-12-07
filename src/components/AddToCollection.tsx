import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { SearchWithLessonOrCollectionRequest, SearchShortCollectionResponse, UpdateCollectionItemRequest } from "@api/dtos";
import { useGlobalBuild } from "@contexts/GlobalContext";
import Spinner from "@components/ui/Spinner";
import { useAddCollection, useAddToCollection, useCopyCollection, useMoveToRoot, useRemoveFromCollection, useSubscribeCollection, useUnsubscribeCollection, useUpdateCollectionImage } from "@hooks/CollectionQueryHooks";
import { LessonMeshCover, type LessonMeshCoverHandle } from "@components/CSSMeshGradients";
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH } from "@constants/length";
import SearchIcon from "./icons/search";
import CheckIcon from "./icons/check";
import FolderIcon from "./icons/folder";
import type { UpdateCollectionImageRequest } from "@app-types/types";
import { useSearchMyCollections } from "@hooks/SearchQueryHooks";

const SEARCH_TAKE = 6;
const SEARCH_DEBOUNCE_MS = 300;

type Props = {
    type: "lessonToCollection" | "subscribeToCollection" | "moveToCollection" | "copyToCollection";

    isHasChildren?: boolean;
    contentId: string;
    parentContentId?: string;
    onClose: () => void;
    className?: string;
};

export default function AddToCollection({ type = "lessonToCollection", isHasChildren, contentId, parentContentId, onClose, className = "" }: Props) {
    const { t } = useTranslation();
    const { addError, addSuccess } = useGlobalBuild();

    const containerRef = useRef<HTMLDivElement>(null);
    const imageGeneratorRef = useRef<LessonMeshCoverHandle>(null);

    const [isCreating, setIsCreating] = useState(false);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [searchText, setSearchText] = useState("");
    const [debouncedText, setDebouncedText] = useState("");

    const [localAddedIds, setLocalAddedIds] = useState<Set<string>>(new Set());
    const [pendingId, setPendingId] = useState<string | null>(null);

    const { mutateAsync: addCollection, isPending: isCreatePending } = useAddCollection(addError, addSuccess);
    const { mutateAsync: updateCollectionImage } = useUpdateCollectionImage(addError);

    const { mutateAsync: addToCollection, isPending: isAdding } = useAddToCollection(addError,
        () => { addSuccess(t("AddToCollection.MovedSuccessfully")); onClose() });
    const { mutateAsync: deleteFromCollection } = useRemoveFromCollection(addError);

    const { mutateAsync: subscribeToCollection, isPending: isSubscribing } = useSubscribeCollection(addError);
    const { mutateAsync: unsubscribeFromCollection, isPending: isUnsubscribing } = useUnsubscribeCollection(addError);

    const { mutateAsync: moveToRoot, isPending: isMovingToRoot } = useMoveToRoot(parentContentId, addError,
        () => { addSuccess(t("AddToCollection.MovedSuccessfully")); onClose() });
    const { mutateAsync: moveToCollection, isPending: isMoveToCollection, } = useAddToCollection(addError,
        () => { if (type === "moveToCollection") { addSuccess(t("AddToCollection.MovedSuccessfully")); onClose() } }, parentContentId!
    )

    const { mutateAsync: copyCollection, isPending: isCopying } = useCopyCollection(addError);

    const isMoving = isMovingToRoot || isMoveToCollection || isCreating;

    const searchRequest: SearchWithLessonOrCollectionRequest = useMemo(() => ({
        text: debouncedText ?? "",
        take: SEARCH_TAKE,
        lessonOrCollectionId: type === "lessonToCollection" ? contentId : null,
        subscribeCollectionId: type === "subscribeToCollection" ? contentId : null,
        moveCollectionId: type === "moveToCollection" || type === "copyToCollection" ? contentId : null,
    }), [debouncedText, contentId, type]);

    const { data: collections, isPending: isSearchPending } = useSearchMyCollections(searchRequest, true);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [onClose]);

    useEffect(() => {
        const timeout = setTimeout(() => setDebouncedText(searchText.trim()), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timeout);
    }, [searchText]);

    const handleToRoot = async () => {
        if (!contentId) return;

        if (type === "moveToCollection") {
            if (isMoving || !parentContentId || type !== "moveToCollection") return;
            await moveToRoot(contentId);
        }

        if (type === "copyToCollection") {

            if (isCopying) return;
            await copyCollection(contentId);
            addSuccess(t("AddToCollection.CopiedSuccessfully"));
            onClose();
        }
    }

    const handleCreate = async () => {
        if (isCreatePending || isAdding) return;

        try {
            const collectionId = await addCollection({ title: title.trim(), description: description.trim() || null });

            if (type === "lessonToCollection") {
                await addToCollection({ collectionId, lessonIds: [contentId] });
            }

            if (type === "subscribeToCollection") {
                await subscribeToCollection({ collectionId: contentId, parentCollectionId: collectionId });
            }

            if (type === "moveToCollection") {
                await moveToCollection({ collectionId, collectionIds: [contentId] } as UpdateCollectionItemRequest);
            }

            if (type === "copyToCollection") {
                const copyId = await copyCollection(contentId);
                await moveToCollection({ collectionId, collectionIds: [copyId] } as UpdateCollectionItemRequest);
                addSuccess(t("AddToCollection.CopiedSuccessfully"));
                onClose();
            }

            if (collectionId) {
                const imageFile = await imageGeneratorRef.current?.exportToWebp();
                if (imageFile)
                    updateCollectionImage({ collectionId, imageFile } as UpdateCollectionImageRequest);
            }

            onClose();
        } catch {
            return;
        }
    };

    const handleAddTo = async (collection: SearchShortCollectionResponse) => {
        if (pendingId) return;

        setPendingId(collection.id);
        try {
            if (!collection.isAdded) {
                if (type === "lessonToCollection") {
                    await addToCollection({ collectionId: collection.id, lessonIds: [contentId] });
                }
                if (type === "subscribeToCollection") {
                    await subscribeToCollection({ parentCollectionId: collection.id, collectionId: contentId });
                }
                if (type === "moveToCollection" && !isMoving) {
                    await moveToCollection({ collectionId: collection.id, collectionIds: [contentId] } as UpdateCollectionItemRequest);
                }
                if (type === "copyToCollection" && !isCopying) {
                    const copyId = await copyCollection(contentId);
                    await moveToCollection({ collectionId: collection.id, collectionIds: [copyId] } as UpdateCollectionItemRequest);
                    addSuccess(t("AddToCollection.CopiedSuccessfully"));
                    onClose();
                }
                setLocalAddedIds(prev => new Set(prev).add(collection.id));
            }
            else {
                if (type === "lessonToCollection") {
                    await deleteFromCollection({ collectionId: collection.id, lessonIds: [contentId] });
                }
                if (type === "subscribeToCollection") {
                    await unsubscribeFromCollection({ parentCollectionId: collection.id, collectionId: contentId });
                }
                setLocalAddedIds(prev => new Set([...prev].filter(id => id !== collection.id)));
            }
        } catch {
            return;
        } finally {
            setPendingId(null);
        }
    };

    if (isHasChildren && (type === "copyToCollection")) {
        return (
            <div
                ref={containerRef}
                className={`absolute right-0 top-[calc(100%+8px)] z-50 w-[340px] bg-primary rounded-large
            shadow-default border border-hint/10 p-lessonCS-medium flex flex-col gap-lessonG-medium ${className}`}
            >
                {!isCreating && (parentContentId || (type === "copyToCollection")) && (
                    <button
                        type="button"
                        onClick={handleToRoot}
                        disabled={isMoving}
                        className="flex items-center gap-lessonG-regular rounded-lesson-medium border border-hint/15 
                    px-lessonSS-medium py-[9px] text-left transition-colors hover:bg-hint/5 disabled:opacity-50"
                    >
                        <div className="flex items-center justify-center w-[30px] h-[30px] rounded-lesson-small bg-hint/10 text-text shrink-0">
                            {isMovingToRoot ? (
                                <Spinner className="w-[14px] h-[14px] text-accent" />
                            ) : (
                                <FolderIcon className="w-[15px] h-[15px]" />
                            )}
                        </div>
                        <div className="flex flex-col gap-[1px] min-w-0 flex-1">
                            <p className="text-lesson-default font-semibold text-text select-none">
                                {t("AddToCollection.ToRoot" + type)}
                            </p>
                            <p className="text-lesson-small text-hint select-none">
                                {t("AddToCollection.ToRootHint" + type)}
                            </p>
                        </div>
                    </button>
                )}
            </div>)
    }

    return (
        <div
            ref={containerRef}
            className={`absolute right-0 top-[calc(100%+8px)] z-50 w-[340px] bg-primary rounded-large
            shadow-default border border-hint/10 p-lessonCS-medium flex flex-col gap-lessonG-medium ${className}`}
        >
            <div className={`flex flex-col ${isCreating ? "gap-lessonG-medium" : ""}`}>
                <button
                    type="button"
                    onClick={() => setIsCreating(v => !v)}
                    className={`flex items-center gap-lessonG-regular rounded-lesson-medium border px-lessonSS-medium py-[10px]
                    text-left transition-colors
                    ${isCreating ? "border-accent/40 bg-accent/5" : "border-hint/15 hover:bg-hint/5"}`}
                >
                    <div className="flex items-center justify-center w-[30px] h-[30px] rounded-lesson-small bg-accent/10 text-accent shrink-0">
                        <p className="text-[20px] font-semibold">+</p>
                    </div>
                    <div className="flex flex-col gap-[1px] flex-1">
                        <p className="text-lesson-default font-semibold text-text select-none">
                            {t("AddToCollection.NewCollection")}
                        </p>
                        <p className="text-lesson-small text-hint select-none">
                            {t("AddToCollection.NewCollectionHint" + type)}
                        </p>
                    </div>
                    <ChevronIcon className={`w-[14px] h-[14px] text-hint transition-transform duration-200 ${isCreating ? "rotate-180" : ""}`} />
                </button>

                <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out
                    ${isCreating ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                    aria-hidden={!isCreating}
                >
                    <div className="overflow-hidden min-h-0">
                        <div className="flex flex-col gap-lessonG-regular pt-[2px]">
                            <LessonMeshCover ref={imageGeneratorRef} renderPreview={false} />
                            <input
                                type="text"
                                value={title}
                                maxLength={MAX_TITLE_LENGTH}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder={t("AddToCollection.TitlePlaceholder")}
                                tabIndex={isCreating ? 0 : -1}
                                className="w-full rounded-lesson-medium border border-hint/20 bg-primary
                                px-lessonSS-medium py-[9px] text-lesson-default text-text
                                outline-none focus:border-accent/50 transition-colors placeholder:text-hint"
                            />
                            <textarea
                                value={description}
                                maxLength={MAX_DESCRIPTION_LENGTH}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder={t("AddToCollection.DescriptionPlaceholder")}
                                rows={3}
                                tabIndex={isCreating ? 0 : -1}
                                className="w-full resize-none rounded-lesson-medium border border-hint/20 bg-primary
                                px-lessonSS-medium py-[9px] text-lesson-default text-text
                                outline-none focus:border-accent/50 transition-colors placeholder:text-hint"
                            />
                            <div className="flex items-center justify-between">
                                <p className="text-[11px] text-hint select-none">{t("AddToCollection.EmptyHint")}</p>
                                <button
                                    type="button"
                                    onClick={handleCreate}
                                    disabled={isCreatePending || isAdding}
                                    tabIndex={isCreating ? 0 : -1}
                                    className="flex items-center gap-[6px] rounded-lesson-medium bg-accent px-lessonCS-small py-[7px]
                                    text-lesson-small font-semibold text-white hover:bg-accent/90 transition-colors disabled:opacity-50"
                                >
                                    {(isCreatePending || isAdding) && <Spinner className="w-[12px] h-[12px] text-white" />}
                                    {t("AddToCollection.Create")}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {!isCreating && ((type === "moveToCollection" && parentContentId) || (type === "copyToCollection")) && (
                <button
                    type="button"
                    onClick={handleToRoot}
                    disabled={isMoving}
                    className="flex items-center gap-lessonG-regular rounded-lesson-medium border border-hint/15 
                    px-lessonSS-medium py-[9px] text-left transition-colors hover:bg-hint/5 disabled:opacity-50"
                >
                    <div className="flex items-center justify-center w-[30px] h-[30px] rounded-lesson-small bg-hint/10 text-text shrink-0">
                        {isMovingToRoot ? (
                            <Spinner className="w-[14px] h-[14px] text-accent" />
                        ) : (
                            <FolderIcon className="w-[15px] h-[15px]" />
                        )}
                    </div>
                    <div className="flex flex-col gap-[1px] min-w-0 flex-1">
                        <p className="text-lesson-default font-semibold text-text select-none">
                            {t("AddToCollection.ToRoot" + type)}
                        </p>
                        <p className="text-lesson-small text-hint select-none">
                            {t("AddToCollection.ToRootHint" + type)}
                        </p>
                    </div>
                </button>
            )}

            {!isCreating && (
                <>
                    <div className="flex items-center gap-lessonG-regular">
                        <div className="flex-1 h-px bg-hint/10" />
                        <p className="text-[11px] font-semibold text-hint uppercase tracking-wide select-none">
                            {t("AddToCollection.Or" + type)}
                        </p>
                        <div className="flex-1 h-px bg-hint/10" />
                    </div>

                    <div className="flex flex-col gap-lessonG-regular">
                        <div className="relative">
                            <SearchIcon className="absolute left-[8px] top-1/2 -translate-y-1/2 w-[14px] h-[14px] text-hint" />
                            <input
                                type="text"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder={t("AddToCollection.SearchPlaceholder")}
                                className="w-full rounded-lesson-small border border-hint/20 bg-primary
                        pl-[25px] pr-[10px] py-[5px] text-lesson-default text-text
                        outline-none focus:border-accent/50 transition-colors placeholder:text-hint"
                            />
                        </div>

                        <div className="flex flex-col gap-[4px] min-h-[40px]">
                            {isSearchPending && (
                                <p className="text-lesson-small text-hint select-none px-[4px]">{t("AddToCollection.Searching")}</p>
                            )}

                            {!isSearchPending && (collections?.length ?? 0) === 0 && (
                                <p className="text-lesson-small text-hint select-none px-[4px]">{t("AddToCollection.NoResults")}</p>
                            )}

                            {collections?.map((collection) => {
                                const added = collection.isAdded || localAddedIds.has(collection.id);
                                const pending = pendingId === collection.id;

                                return (
                                    <button
                                        key={collection.id}
                                        type="button"
                                        disabled={!!pendingId}
                                        onClick={() => handleAddTo(collection)}
                                        className={`flex items-center gap-lessonG-regular rounded-lesson-medium px-lessonSS-medium py-[8px]
                                text-left transition-colors
                                ${added ? "bg-accent/10 cursor-default" : "hover:bg-text/5 cursor-pointer"}
                                ${pendingId && !pending && !added ? "opacity-50" : ""}`}
                                    >
                                        <div className="flex items-center justify-center w-[30px] h-[30px] rounded-lesson-small bg-hint/10 text-hint shrink-0">
                                            <FolderIcon className="w-[15px] h-[15px]" />
                                        </div>
                                        <div className="flex flex-col gap-[1px] min-w-0 flex-1">
                                            <p className="text-lesson-default font-semibold text-text truncate">{collection.title}</p>
                                            <p className="text-lesson-small text-hint truncate">
                                                {
                                                    collection.lessonCount > 0 && `${collection.lessonCount} ${t("AddToCollection.Lessons")}`
                                                }
                                                {
                                                    collection.collectionCount > 0 && ` · ${collection.collectionCount} ${t("AddToCollection.Collections")}`
                                                }
                                            </p>
                                        </div>
                                        {pending && <Spinner className="w-[14px] h-[14px] text-accent shrink-0" />}
                                        {added && (
                                            <span className="flex items-center gap-[4px] text-lesson-small font-semibold text-accent shrink-0">
                                                <CheckIcon className="w-[12px] h-[12px]" />
                                                {t("AddToCollection.Added")}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

function ChevronIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}