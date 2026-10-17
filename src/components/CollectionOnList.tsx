import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { ShortCollectionResponse } from "@api/dtos";
import ProcentBar from "./ui/ProcentBar";
import FolderIcon from "./icons/folder";
import { DateFormatter } from "@utils/DateFormatter";

type Props = {
    className?: string;
    collection: ShortCollectionResponse;
};

export default function CollectionOnList({ className = "", collection }: Props) {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const progress = collection.progress ?? 0;
    const hasOpened = !!collection.openedAt;
    const dateValue = collection.openedAt ?? collection.updatedAt;

    function handleClick() {
        navigate(`/collections/${collection.id}`);
    }

    return (
        <div
            className={`group relative select-none card-style min-w-[340px] p-cardSpacing-medium
            flex flex-col gap-homeGap-medium cursor-pointer ${className}`}
            onClick={handleClick}>
            <div className="flex flex-row items-start justify-between gap-homeGap-medium">
                <div className="flex flex-col gap-[6px] min-w-0">
                    <p className="text-home-title font-semibold leading-tight line-clamp-2">{collection.title}</p>
                    <p className="text-home-default text-text/60">
                        {collection.lessonCount} {t("Collection.LessonsCount")}
                        {collection.collectionCount > 0 && (
                            <>
                                {" • "}
                                {collection.collectionCount} {t("Collection.CollectionsCount")}
                            </>
                        )}
                    </p>
                </div>
                <FolderIcon className="w-auto h-[28px] shrink-0 text-text/45 transition-colors duration-200 group-hover:text-accent" />
            </div>

            <div className="relative h-[172px] w-full rounded-large overflow-hidden bg-hint/15">
                {collection.imageUrl && (
                    <img
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        src={collection.imageUrl}
                        alt=""
                        draggable={false}
                    />
                )}
            </div>

            <div className="flex flex-col gap-homeGap-small">
                <ProcentBar className="w-full h-[10px]" percent={progress} />
                <p className="text-home-default font-semibold text-text">
                    {t("Collection.Progress")}: <span className="text-accent">{progress}%</span>
                </p>
                <p className="text-home-default text-text/60">
                    {hasOpened ? t("Collection.LastOpened") : t("Collection.LastUpdated")}
                    {": "}
                    {DateFormatter.toNearest(dateValue)}
                </p>
            </div>
        </div>
    );
}