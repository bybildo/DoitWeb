import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { ShortCollectionResponse } from "@api/dtos";
import { DotsIcon } from "./CardsToolbar";
import { DateFormatter } from "@utils/DateFormatter";
import LinkIcon from "./icons/link";

type Props = {
    className?: string;
    collection: ShortCollectionResponse;
    orientation?: "vertical" | "horizontal";
    onMenuClick?: () => void;
    renderMenu?: (onClose: () => void) => React.ReactNode;
};

type FolderCoverProps = {
    imageUrl?: string | null;
    height: number;
    onLoad?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
    children?: React.ReactNode;
};

function folderPath(w: number, h: number) {
    const bottom = h + 10;
    return `M0,${bottom} L0,28.8 Q0,0 21,0 L84,0 C105,0 105,24 126,24 L${w - 21},24 Q${w},24 ${w},43.2 L${w},${bottom}`;
}

function FolderCover({ imageUrl, height, onLoad, children }: FolderCoverProps) {
    const rawId = useId();
    const clipId = "folder-clip-" + rawId.replace(/:/g, "");
    const ref = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;

        const update = () => setWidth(el.getBoundingClientRect().width);
        update();

        const observer = new ResizeObserver(update);
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const d = folderPath(width, height);

    return (
        <div ref={ref} className="relative w-full" style={{ height }}>
            {width > 0 && (
                <svg
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    className="absolute inset-0 block"
                    aria-hidden="true">
                    <defs>
                        <clipPath id={clipId}>
                            <path d={d} />
                        </clipPath>
                    </defs>

                    <g clipPath={`url(#${clipId})`}>
                        <rect width={width} height={height} className="fill-hint/20" />
                        {imageUrl && (
                            <image
                                href={imageUrl}
                                width={width}
                                height={height}
                                preserveAspectRatio="xMidYMid slice"
                            />
                        )}
                        <path d={d} fill="none" stroke="white" strokeWidth="10" />
                    </g>
                </svg>
            )}

            {imageUrl && onLoad && (
                <img src={imageUrl} crossOrigin="anonymous" onLoad={onLoad} alt="" className="hidden" />
            )}

            {children}
        </div>
    );
}

export default function CollectionOnList({ className = "", renderMenu, collection, orientation = "vertical", onMenuClick }: Props) {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const [isLightBg, setIsLightBg] = useState(!collection.imageUrl);
    const [isToolbarOpen, setIsToolbarOpen] = useState(false);

    useEffect(() => {
        setIsLightBg(!collection.imageUrl);
    }, [collection.imageUrl]);

    const hasOpened = !!collection.openedAt;
    const dateValue = collection.openedAt ?? collection.updatedAt;
    const dueCount = collection.fsrsDueCount ?? 0;
    const newCount = collection.fsrsNewCount ?? 0;

    const total = collection.cardCount ?? 0;
    const fresh = total > 0 ? Math.min(100, Math.round((newCount / total) * 100)) : 0;
    const inProgress = total > 0 ? Math.min(100 - fresh, Math.round((dueCount / total) * 100)) : 0;
    const mastered = total > 0 ? Math.max(0, 100 - fresh - inProgress) : 0;

    function handleClick() {
        navigate(`/collections/${collection.id}`);
    }

    function handleImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
        try {
            const img = e.currentTarget;
            if (!img.naturalWidth || !img.naturalHeight) return;

            const canvas = document.createElement("canvas");
            canvas.width = 24;
            canvas.height = 10;

            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (!ctx) return;

            const sy = Math.floor(img.naturalHeight * 0.65);
            const sh = Math.max(1, img.naturalHeight - sy);
            ctx.drawImage(img, 0, sy, img.naturalWidth, sh, 0, 0, 24, 10);

            const { data } = ctx.getImageData(0, 0, 24, 10);
            let luminanceSum = 0;
            const pixels = data.length / 4;

            for (let i = 0; i < data.length; i += 4) {
                luminanceSum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            }

            setIsLightBg(luminanceSum / pixels > 210);
        } catch {
            setIsLightBg(false);
        }
    }

    const counts = (
        <>
            {collection.lessonCount} {t("Collection.LessonsCount")}
            {collection.collectionCount > 0 && (
                <>
                    {" • "}
                    {collection.collectionCount} {t("Collection.CollectionsCount")}
                </>
            )}
            {collection.cardCount > 0 && (
                <>
                    {" • "}
                    {collection.cardCount} {t("Collection.CardsCount")}
                </>
            )}
        </>
    );

    if (orientation === "horizontal") {
        return (
            <div
                className={`group relative select-none card-style w-full h-[136px] p-0 cursor-pointer flex flex-row ${className}`}
                onClick={handleClick}>
                <div className="relative w-[200px] shrink-0 bg-hint/15 overflow-hidden rounded-l-[inherit]">
                    {collection.imageUrl && (
                        <img
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            src={collection.imageUrl}
                            alt=""
                        />
                    )}
                </div>

                <div className="flex flex-col justify-between flex-1 min-w-0 px-cardSpacing-medium py-cardSpacing-small">
                    <div className="flex flex-row items-center justify-between gap-homeGap-medium min-w-0">
                        <div className="flex flex-row gap-[6px] items-center min-w-0">
                            <p className="text-home-title font-semibold truncate">{collection.title}</p>
                            {collection.isSubscribe && <LinkIcon className="w-[15px] h-[15px] shrink-0 text-text/60" />}
                        </div>

                        <div className="flex flex-row items-center gap-[8px] shrink-0">
                            {(dueCount > 0 || newCount > 0) && (
                                <div className="flex flex-row flex-wrap items-center gap-[6px]">
                                    {newCount > 0 && (
                                        <span className="flex items-center gap-[5px] rounded-full bg-accent/10 px-[8px] py-[2px] text-[12px] font-semibold text-accent">
                                            <span className="w-[5px] h-[5px] rounded-full bg-accent" />
                                            {t("Collection.NewCount", { count: newCount })}
                                        </span>
                                    )}
                                    {dueCount > 0 && (
                                        <span className="flex items-center gap-[5px] rounded-full bg-error/10 px-[8px] py-[2px] text-[12px] font-semibold text-error">
                                            <span className="w-[5px] h-[5px] rounded-full bg-error" />
                                            {t("Collection.DueCount", { count: dueCount })}
                                        </span>
                                    )}
                                </div>
                            )}

                            {renderMenu && (
                                <div className="relative" onClick={(e) => e.stopPropagation()}>
                                    <button
                                        type="button"
                                        onClick={() => setIsToolbarOpen((prev) => !prev)}
                                        className="flex items-center justify-center w-[24px] h-[24px] rounded-small text-hint hover:text-text transition-colors"
                                    >
                                        <DotsIcon className="w-[18px] h-[18px]" />
                                    </button>

                                    {isToolbarOpen && (
                                        <div className="absolute right-0 top-[calc(100%+4px)] z-50">
                                            {renderMenu(() => setIsToolbarOpen(false))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-homeGap-small">
                        <div className="flex flex-col gap-[4px]">
                            <p className="text-[12px] text-text/60">{t("Collection.Progress")}</p>
                            <div className="flex flex-row w-full h-[6px] gap-[2px] rounded-full overflow-hidden bg-hint/20">
                                {mastered > 0 && <div className="h-full bg-emerald-500" style={{ width: `${mastered}%` }} />}
                                {inProgress > 0 && <div className="h-full bg-accent" style={{ width: `${inProgress}%` }} />}
                                {fresh > 0 && <div className="h-full bg-hint/40" style={{ width: `${fresh}%` }} />}
                            </div>
                        </div>

                        <div className="flex flex-row items-center justify-between gap-homeGap-small">
                            <p className="text-[12px] text-text/60 truncate">{counts}</p>
                            <p className="text-[12px] text-text/60 shrink-0">
                                {hasOpened ? t("Collection.LastOpened") : t("Collection.LastUpdated")}
                                {": "}
                                {DateFormatter.toNearest(dateValue)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`group relative select-none w-[300px] shrink-0 cursor-pointer ${className}`} onClick={handleClick}>
            <div className="relative flex flex-col drop-shadow-[0_2px_6px_rgba(0,0,0,0.15)]">
                <FolderCover
                    height={120}
                    imageUrl={collection.imageUrl}
                    onLoad={handleImageLoad}>
                    <div className="absolute inset-x-1 bottom-0 flex flex-row items-center gap-homeGap-regular px-cardSpacing-small pb-cardSpacing-small">
                        <div className={`flex flex-row items-center gap-[6px] flex-1 min-w-0 ${isLightBg ? "text-text" : "text-white"}`}>
                            <p className="text-home-title font-semibold truncate transition-colors duration-200">
                                {collection.title}
                            </p>
                            {collection.isSubscribe && (
                                <LinkIcon className="w-[14px] h-[14px] shrink-0 transition-colors duration-200" />
                            )}
                        </div>
                        {onMenuClick && (
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); onMenuClick(); }}
                                className={`flex items-center justify-center w-[28px] h-[28px] shrink-0 rounded-small transition-colors
                                ${isLightBg
                                        ? "bg-black/10 text-black hover:bg-black/15"
                                        : "bg-black/35 text-white hover:bg-black/55"}`}>
                                <DotsIcon className="w-[16px] h-[16px] rotate-90" />
                            </button>
                        )}
                    </div>
                </FolderCover>

                <div className="relative flex flex-col gap-homeGap-small bg-primary border-x-[5px] border-b-[5px] border-white rounded-b-large px-cardSpacing-small pt-homeGap-small pb-cardSpacing-small">
                    <p className="text-[12px] text-text/65 truncate">{counts}</p>

                    <div className="flex flex-col gap-[3px]">
                        <div className="flex flex-row justify-between">
                            <p className="text-[12px] text-text/60">{t("Collection.Progress")}:</p>
                        </div>
                        <div className="flex flex-row w-full h-[6px] gap-[2px] rounded-full overflow-hidden bg-hint/20">
                            {mastered > 0 && <div className="h-full bg-emerald-500" style={{ width: `${mastered}%` }} />}
                            {inProgress > 0 && <div className="h-full bg-accent" style={{ width: `${inProgress}%` }} />}
                            {fresh > 0 && <div className="h-full bg-hint/40" style={{ width: `${fresh}%` }} />}
                        </div>
                    </div>

                    <p className="text-[12px] text-text/50 truncate">
                        {hasOpened ? t("Collection.LastOpened") : t("Collection.LastUpdated")}
                        {": "}
                        {DateFormatter.toNearest(dateValue)}
                    </p>

                    {(dueCount > 0 || newCount > 0) && (
                        <div className="flex flex-row flex-wrap items-center gap-[6px]">
                            {newCount > 0 && (
                                <span className="flex items-center gap-[5px] rounded-full bg-accent/10 px-[8px] py-[2px]
                                text-[12px] font-semibold text-accent">
                                    <span className="w-[5px] h-[5px] rounded-full bg-accent" />
                                    {t("Collection.NewCount", { count: newCount })}
                                </span>
                            )}
                            {dueCount > 0 && (
                                <span className="flex items-center gap-[5px] rounded-full bg-error/10 px-[8px] py-[2px]
                                text-[12px] font-semibold text-error">
                                    <span className="w-[5px] h-[5px] rounded-full bg-error" />
                                    {t("Collection.DueCount", { count: dueCount })}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}