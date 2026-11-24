import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CircularProgressBar from "@components/ui/CircularProgressBar";
import CollectionOnList from "@components/CollectionOnList";
import LessonOnList from "@components/LessonOnList";
import CardsSetIcon from "@components/icons/cardsSet";
import FolderIcon from "@components/icons/folder";
import { useCollectionLoader } from "@hooks/CollectionQueryHooks";

export default function CollectionPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const { data: collection, isLoading, isError } = useCollectionLoader(id!);

    if (isLoading) return <div>Завантаження</div>;
    if (isError) return <div>Помилка</div>;
    if (!collection) return <div></div>;

    const children = collection.child ?? [];
    const lessons = collection.lessons ?? [];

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

                    <div className="flex flex-row w-full justify-between bg-white rounded-large shadow-default p-lessonCS-large">
                        <div className="flex flex-col gap-lessonG-medium w-[80%]">
                            <div className="flex flex-col gap-lessonG-regular">
                                <p className="text-lesson-header font-semibold">{collection.title}</p>
                                {collection.description && (
                                    <p className="text-lesson-default text-hint">{collection.description}</p>
                                )}
                            </div>

                            <div className="flex flex-row flex-wrap gap-lessonG-large">
                                <div className="flex flex-row items-center gap-lessonG-regular text-hint">
                                    <CardsSetIcon className="w-auto h-[1.8cqw]" />
                                    <p className="text-lesson-default">
                                        <span className="font-semibold text-text">{collection.lessonCount}</span> {t("Collection.LessonsCount")}
                                    </p>
                                </div>
                                {collection.collectionCount > 0 && (
                                    <div className="flex flex-row items-center gap-lessonG-regular text-hint">
                                        <FolderIcon className="w-auto h-[1.8cqw]" />
                                        <p className="text-lesson-default">
                                            <span className="font-semibold text-text">{collection.collectionCount}</span> {t("Collection.CollectionsCount")}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col w-[20%] items-center">
                            <div className="flex flex-row w-full justify-end">
                                <CircularProgressBar className="w-[10cqw] p-[0.6cqw]" progress={collection.progress}
                                    bgColor="#e5e7eb" fgColor="var(--color-accent)" />
                            </div>
                        </div>
                    </div>

                    {children.length > 0 && (
                        <div className="flex flex-col gap-lessonG-regular">
                            <div className="flex flex-col">
                                <p className="text-lesson-title font-semibold">{t("Collection.Page.Collections")}</p>
                                <p className="text-lesson-default font-normal text-hint">{t("Collection.Page.CollectionsDescription")}</p>
                            </div>
                            <div className="flex flex-col gap-lessonG-regular">
                                {children.map((child) => (
                                    <CollectionOnList key={child.id} collection={child} orientation="horizontal" />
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
                                    <LessonOnList key={lesson.id} lessonsList={lesson} orientation="horizontal" />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}