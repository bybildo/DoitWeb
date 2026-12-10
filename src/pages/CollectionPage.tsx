import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PrivacyType, type UpdateCollectionItemRequest } from "@api/dtos";
import { DotsIcon } from "@components/CardsToolbar";
import CollectionToolbar from "@components/CollectionToolbar";
import CircularProgressBar from "@components/ui/CircularProgressBar";
import CollectionOnList from "@components/CollectionOnList";
import LessonOnList from "@components/LessonOnList";
import CalendarIcon from "@components/icons/calendar";
import CardsSetIcon from "@components/icons/cardsSet";
import ClockIcon from "@components/icons/clock";
import FolderIcon from "@components/icons/folder";
import PersonIcon from "@components/icons/person";
import { useCollectionLoader, useRemoveCollection, useRemoveFromCollection, useUnsubscribeCollection } from "@hooks/CollectionQueryHooks";
import { DateFormatter } from "@utils/DateFormatter";
import { privacyIcon } from "@utils/UiHelper";
import EditCollection from "@components/EditCollection";
import { CollectionAccessSettings } from "@components/AccessSettings";
import { useGlobalBuild } from "@contexts/GlobalContext";
import CollectionAddMenu from "@components/CollectionAddMenu";
import CollectionItemToolbar from "@components/CollectionItemToolbar";
import { useQueryClient } from "@tanstack/react-query";
import TeachingMethodsSection from "@components/TeachingMethodsSection";

export default function CollectionPage() {
    const queryClient = useQueryClient();
    const { id } = useParams();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const { data: collection, isLoading, isError } = useCollectionLoader(id!);

    const [isToolbarOpen, setIsToolbarOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isAccessOpen, setIsAccessOpen] = useState(false);
    const [isAddToCollectionOpen, setIsAddToCollectionOpen] = useState(false);

    useEffect(() => {
        setIsToolbarOpen(false);
        setIsEditing(false);
        setIsAccessOpen(false);
        setIsAddToCollectionOpen(false);
    }, [id]);

    const { addError, addSuccess } = useGlobalBuild();
    const { mutate: removeCollection, isPending: removePending } = useRemoveCollection(addError, collection?.parentCollectionId!);
    const { mutate: removeFromCollection } = useRemoveFromCollection(addError, collection?.id!);
    const { mutate: unsubscribeCollection } = useUnsubscribeCollection(addError);

    if (isLoading) return <div>Завантаження</div>;
    if (isError) return <div>Помилка</div>;
    if (!collection) return <div></div>;

    const children = collection.child ?? [];
    const lessons = collection.lessons ?? [];
    const PrivacyIcon = privacyIcon(collection.privacyType);
    const progress = collection.masteryProgress?.memorization ?? 0;

    const tagStyle = `text-lesson-small text-accent py-lessonSS-small px-lessonSS-medium gap-lessonG-regular
    rounded-lesson-small bg-accent/8 font-semibold select-none`;

    function toAuthorProfilePage() {
        if (!collection?.authorId) return;
        navigate(`/profile/${collection.authorId}`);
    }

    async function onDeleteClick() {
        if (removePending) return;

        await removeCollection(collection?.id!);
        addSuccess(t("Collection.Page.Deleted"));
        navigate("/");
    }

    return (
        <div className="@container flex flex-col items-center py-[1vw]">
            <div className="@container w-[clamp(30vw,55rem,90vw)]">
                <div className="flex flex-col gap-lessonG-medium text-text py-lessonG-medium">
                    {collection.parentCollectionId && (
                        <p
                            className="text-lesson-small text-hint font-semibold select-none cursor-pointer hover:text-text transition-colors w-fit"
                            onClick={() => navigate(`/collections/${collection.parentCollectionId}`)}>
                            ← {t("Collection.Page.Back")}
                        </p>
                    )}

                    <div className="relative flex flex-col gap-lessonG-medium w-full bg-white rounded-large shadow-default p-lessonCS-large">
                        <div className="absolute top-[1.5cqw] right-[1.5cqw] z-10">
                            <div onClick={() => setIsToolbarOpen(prev => !prev)}>
                                <DotsIcon className="w-[2cqw] h-[2cqw] cursor-pointer text-hint hover:text-text transition-colors" />
                            </div>
                            {isToolbarOpen && (
                                <div className="absolute top-0 right-0 mt-[2.5cqw]">
                                    <CollectionToolbar
                                        collectionId={collection.id}
                                        parentCollectionId={collection.parentCollectionId!}
                                        isAuthor={collection.isAuthor}
                                        privacy={collection.privacyType}
                                        onClose={() => setIsToolbarOpen(false)}
                                        onAddToCollection={() => { setIsAddToCollectionOpen(pr => !pr) }}
                                        onEdit={() => setIsEditing(isEditing => !isEditing)}
                                        onPrivacy={() => { setIsAccessOpen(isAccessOpen => !isAccessOpen) }}
                                        onDelete={onDeleteClick}
                                        isHasChildren={children.length > 0}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex flex-row w-full justify-between">
                            <div className="flex flex-col gap-lessonG-medium flex-1 min-w-0">
                                <div className="flex flex-row flex-wrap gap-lessonG-regular">
                                    <p className={tagStyle}>{t("Collection.Page.Badge")}</p>
                                    <div
                                        className={`${tagStyle} flex flex-row items-center gap-lessonG-small
                                        ${collection.privacyType !== PrivacyType.Public ? "text-hint bg-hint/20" : ""}`}>
                                        {PrivacyIcon && <PrivacyIcon className="w-auto h-[1.5cqw]" />}
                                        <p>{t(`Privacy.${collection.privacyType}`)}</p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-lessonG-regular">
                                    <p className="text-lesson-header font-semibold">{collection.title}</p>
                                    {collection.description && (
                                        <p className="text-lesson-default text-hint">{collection.description}</p>
                                    )}
                                </div>
                            </div>

                            <div className="shrink-0 mt-[1cqw]">
                                <CircularProgressBar
                                    className="w-[10cqw] p-[0.6cqw]"
                                    progress={progress}
                                    bgColor="#e5e7eb"
                                    fgColor="var(--color-accent)"
                                />
                            </div>
                        </div>

                        <div className="flex flex-row items-center gap-lessonG-large">
                            <div className="cursor-pointer" onClick={toAuthorProfilePage}>
                                <CollectionInformationElement
                                    title={t("Collection.Author")}
                                    info={collection.authorName}
                                    img={collection.authorUrl}
                                    SvgElement={PersonIcon}
                                />
                            </div>

                            {collection.lastOpenedAt ? (
                                <CollectionInformationElement
                                    title={t("Collection.LastRepetition")}
                                    info={DateFormatter.toAbsolute(collection.lastOpenedAt)}
                                    SvgElement={ClockIcon}
                                />
                            ) : (
                                <CollectionInformationElement
                                    title={t("Collection.LastUpdated")}
                                    info={DateFormatter.toAbsolute(collection.updatedAt)}
                                    SvgElement={ClockIcon}
                                />
                            )}

                            <CollectionInformationElement
                                title={t("Collection.LessonsInSet")}
                                info={`${collection.lessonCount} ${t("Collection.LessonsCount")}`}
                                SvgElement={CalendarIcon}
                            />

                            <CollectionInformationElement
                                title={t("Collection.CardsInSet")}
                                info={`${collection.cardCount} ${t("Collection.CardsCount")}`}
                                SvgElement={CardsSetIcon}
                            />

                            {collection.collectionCount > 0 && (
                                <CollectionInformationElement
                                    title={t("Collection.CollectionsInSet")}
                                    info={`${collection.collectionCount} ${t("Collection.CollectionsCount")}`}
                                    SvgElement={FolderIcon}
                                />
                            )}
                        </div>
                    </div>

                    {isEditing && (
                        <div>
                            <EditCollection
                                collectionId={collection.id}
                                title={collection.title}
                                description={collection.description}
                                privacy={collection.privacyType}
                                imageUrl={collection.imageUrl}
                                onClose={() => setIsEditing(false)}
                            />
                        </div>
                    )}

                    {isAccessOpen && (
                        <>
                            <div className="flex flex-col">
                                <p className="text-lesson-title font-semibold">{t("Lesson.AccessTitle")}</p>
                                <p className="text-lesson-default font-normal text-hint">{t("Lesson.AccessDescription")}</p>
                            </div>

                            <CollectionAccessSettings isEnabled={isAccessOpen} collectionId={collection.id} privacy={collection.privacyType} onClose={() => setIsAccessOpen(false)}
                                className="relative flex flex-row w-full justify-between bg-white rounded-large shadow-default p-lessonCS-large" />
                        </>

                    )}

                    {isAddToCollectionOpen && (
                        <CollectionAddMenu
                            targetCollectionId={collection.id}
                            onClose={() => setIsAddToCollectionOpen(false)}
                        />
                    )}

                    <TeachingMethodsSection
                        title={t("Collection.Page.TeachingMethodsTitle")}
                        description={t("Collection.Page.TeachingMethodsDescription")}
                        methods={collection.teachingMethods ?? []}
                        onMethodClick={(method) => navigate(method)}
                    />
                    
                    {children.length > 0 && (
                        <div className="flex flex-col gap-lessonG-regular">
                            <div className="flex flex-col">
                                <p className="text-lesson-title font-semibold">{t("Collection.Page.Collections")}</p>
                                <p className="text-lesson-default font-normal text-hint">{t("Collection.Page.CollectionsDescription")}</p>
                            </div>
                            <div className="flex flex-col gap-lessonG-regular">
                                {children.map((child) => (
                                    <CollectionOnList
                                        key={child.id}
                                        collection={child}
                                        orientation="horizontal"
                                        renderMenu={(onClose) =>
                                            child.isSubscribe ? (
                                                <CollectionItemToolbar
                                                    type="subscription"
                                                    onClose={onClose}
                                                    onDelete={() => unsubscribeCollection({ collectionId: child.id, parentCollectionId: collection.id })}
                                                />
                                            ) : (
                                                <CollectionToolbar
                                                    collectionId={child.id}
                                                    parentCollectionId={collection.id}
                                                    isAuthor={child.isAuthor ?? false}
                                                    isHasChildren={false}
                                                    privacy={child.privacyType ?? PrivacyType.Private}
                                                    onClose={onClose}
                                                    onDelete={() => {
                                                        removeCollection(child.id)
                                                        queryClient.invalidateQueries({ queryKey: ["collections", collection?.id] });
                                                    }}
                                                />
                                            )
                                        }
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col gap-lessonG-regular">
                        <div className="flex flex-col">
                            <p className="text-lesson-title font-semibold">{t("Collection.Page.Lessons")}</p>
                            <p className="text-lesson-default font-normal text-hint">{t("Collection.Page.LessonsDescription")}</p>
                        </div>

                        {lessons.length === 0 ? (
                            <p className="text-lesson-default text-hint select-none py-lessonCS-medium text-center">
                                {t("Collection.Page.NoLessons")}
                            </p>
                        ) : (
                            <div className="flex flex-col gap-lessonG-regular">
                                {lessons.map((lesson) => (
                                    <LessonOnList key={lesson.id} lessonsList={lesson} orientation="horizontal"
                                        onCollectionDelete={() => removeFromCollection({
                                            collectionId: collection.id,
                                            lessonIds: [lesson.id]
                                        } as UpdateCollectionItemRequest)} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

type CIEProps = {
    title: string;
    info: string | null | undefined;
    SvgElement?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    img?: string | null | undefined;
};

function CollectionInformationElement({ title, info, SvgElement, img }: CIEProps) {
    const [isImgError, setImgError] = useState(false);

    useEffect(() => {
        setImgError(false);
    }, [img]);

    return (
        <div className="flex flex-row items-center gap-lessonG-regular">
            <div className="relative w-[4cqw] h-[4cqw] shrink-0">
                {img && !isImgError ? (
                    <img
                        className="w-full h-full rounded-full object-cover select-none bg-text/5"
                        src={img}
                        alt=""
                        onError={() => setImgError(true)}
                    />
                ) : (
                    <div className="w-full h-full rounded-lesson-small bg-text/5"></div>
                )}

                {SvgElement && (!img || isImgError) && (
                    <SvgElement className="overflow-visible absolute top-1/2 left-1/2 w-1/2 h-1/2 -translate-x-1/2 -translate-y-1/2 text-hint" />
                )}
            </div>

            <div className="flex flex-col">
                <p className="text-lesson-default text-hint">{title}</p>
                <p className="text-lesson-default">{info}</p>
            </div>
        </div>
    );
}