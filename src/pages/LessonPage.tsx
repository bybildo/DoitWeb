import { CardProgressStatusType, LearningMemorizationType, PrivacyType, type CardWithProgressResponse, type CopyLessonRequest } from "@api/dtos";
import type { TextWithRoute } from "@app-types/types";
import AudioButton from "@components/AudioButton";
import { DotsIcon } from "@components/CardsToolbar";
import FavoriteButton from "@components/FavoriteButton";
import CalendarIcon from "@components/icons/calendar";
import CardsSetIcon from "@components/icons/cardsSet";
import ClockIcon from "@components/icons/clock";
import InvisibleIcon from "@components/icons/invisible";
import PersonIcon from "@components/icons/person";
import PlanetIcon from "@components/icons/planet";
import SearchIcon from "@components/icons/search";
import SettingIcon from "@components/icons/setting";
import VisibleIcon from "@components/icons/visible";
import ExportLesson from "@components/ExportLesson";
import LessonToolbar from "@components/LessonToolbar";
import MemorizationTypeSettings from "@components/MemorizationTypeSettings";
import CircularProgressBar from "@components/ui/CircularProgressBar";
import { useGlobalBuild } from "@contexts/GlobalContext";
import { useCopyLesson, useDeleteLesson, useLessonsLoader } from "@hooks/LessonsQueryHooks";
import { formateProgressStatus } from "@utils/CardLearningFormatter";
import { DateFormatter } from "@utils/DateFormatter";
import { privacyIcon } from "@utils/UiHelper";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { LessonAccessSettings } from "@components/AccessSettings";

const STATUS_STYLE: Record<CardProgressStatusType, string> = {
    New: "bg-blue-500/10 text-blue-600",
    Learning: "bg-amber-500/10 text-amber-600",
    Review: "bg-emerald-500/10 text-emerald-600",
    Relearning: "bg-amber-500/10 text-amber-600",
};

const PROGRESS_COLOR: Record<CardProgressStatusType, string> = {
    New: "bg-hint/20",
    Learning: "bg-amber-500",
    Review: "bg-emerald-500",
    Relearning: "bg-amber-500",
};

export default function LessonPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { data: lesson, isLoading, isError } = useLessonsLoader(id!);
    const { addError, addSuccess } = useGlobalBuild();
    const { mutateAsync: copyLesson, isPending: copyLessonIsPending } = useCopyLesson(addError);
    const { mutateAsync: deleteLesson, isPending: deleteLessonIsPending } = useDeleteLesson(id!, addError);

    const { t } = useTranslation();

    const routes: TextWithRoute[] = [
        { text: "Урок 1", route: "/lesson/1" },
        { text: "Урок 2", route: "/lesson/2" },
    ];

    const [isAccessOpen, setIsAccessOpen] = useState(false);
    const [isExportOpen, setIsExportOpen] = useState(false);
    const [isLessonToolbarOpen, setIsLessonToolbarOpen] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    const [currentMethodPage, setCurrentMethodPage] = useState(0);

    const methods = lesson?.teachingMethods || [];
    const ITEMS_PER_PAGE = 6;
    const totalMethodPages = Math.ceil(methods.length / ITEMS_PER_PAGE);

    const tagStyle = `text-lesson-small text-accent py-lessonSS-small px-lessonSS-medium gap-lessonG-regular
    rounded-lesson-small bg-accent/8 font-semibold select-none cursor-pointer`;

    function onTeachingMethodClick(method: string) {
        navigate(method);
    }

    function onEditClick() {
        navigate(`/EditLesson/${id}`);
    }

    async function onCopyLessonClick() {
        if (copyLessonIsPending) return;
        await copyLesson({ lessonId: id } as CopyLessonRequest);
        addSuccess("Global.Success.LessonCopy");
    };

    function onExportClick() {
        setIsExportOpen(true);
    };

    function onAccessClick() {
        setIsAccessOpen(prev => !prev);
        setIsLessonToolbarOpen(false);
    }

    async function onDeleteClick() {
        if (deleteLessonIsPending) return;
        await deleteLesson(id!);
        addSuccess("Global.Success.LessonDelete");
        navigate('/');
    };

    function toAutorProfilePage() {
        navigate(`/profile/${lesson?.authorId}`);
    }

    useEffect(() => {
        setIsFavorite(lesson?.isFavorite || false);
    }, [lesson]);

    if (isLoading) return <div>Завантаження</div>;
    if (isError) return <div>Помилка</div>;
    if (!lesson) return <div></div>;

    const PrivacyIcon = lesson ? privacyIcon(lesson.privacy) : null;

    return (
        <div className={`@container flex flex-col items-center py-[1vw]}`}>
            <div className="@container w-[clamp(30vw,55rem,90vw)]">
                <div className="flex flex-col gap-lessonG-medium text-text py-lessonG-medium">
                    <div className="flex flex-col gap-lessonG-regular">
                        <div className="flex flex-row gap-lessonG-regular text-lesson-small text-hint font-semibold select-none cursor-pointer">
                            {routes.map((route, index) => index != routes.length - 1 ?
                                (<Fragment key={route.route}><p key={index}>{route.text}</p><p className="font-normal">/</p></Fragment>) :
                                (<p className="text-text" key={index}>{route.text}</p>)
                            )}
                        </div>

                        <div className="relative flex flex-row w-full justify-between bg-white rounded-large shadow-default p-lessonCS-large">
                            <div className="absolute top-[1.5cqw] right-[1.5cqw] z-10">
                                <div onClick={() => setIsLessonToolbarOpen(prev => !prev)}>
                                    <DotsIcon className="w-[2cqw] h-[2cqw] cursor-pointer text-hint hover:text-text transition-colors" />
                                </div>
                                {isLessonToolbarOpen && (
                                    <div className="absolute top-0 right-0 mt-[2.5cqw]">
                                        <LessonToolbar
                                            lessonId={lesson?.id!}
                                            onClose={() => setIsLessonToolbarOpen(false)}
                                            isShowCopy={lesson?.isAuthor || lesson?.privacy === PrivacyType.Public}
                                            isAuthor={lesson?.isAuthor || false}
                                            isShowAccess={lesson?.privacy === PrivacyType.ByPassword || lesson?.privacy === PrivacyType.ByLink || lesson?.privacy === PrivacyType.ByUsername}
                                            onEdit={onEditClick}
                                            onDuplicate={onCopyLessonClick}
                                            onExport={onExportClick}
                                            onAccess={onAccessClick}
                                            onDelete={onDeleteClick}
                                        />
                                    </div>
                                )}
                                {isExportOpen && lesson && (
                                    <ExportLesson lesson={lesson} onClose={() => setIsExportOpen(false)} />
                                )}
                            </div>

                            <div className="flex flex-col gap-lessonG-medium w-[80%]">
                                <div className="flex flex-row gap-lessonG-regular">
                                    {lesson?.topic && (<p className={tagStyle}>{lesson?.topic}</p>)}
                                    {lesson?.tags?.map((tag, index) =>
                                        (<p className={tagStyle} key={index}>{tag}</p>))}
                                    <div className={`${tagStyle} flex flex-row items-center gap-lessonG-small cursor-default!
                                    ${lesson?.privacy != PrivacyType.Public && "text-hint bg-hint/20"}`}>
                                        {PrivacyIcon && <PrivacyIcon className="w-auto h-[1.5cqw]" />}
                                        <p>{lesson?.privacy}</p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-lessonG-regular">
                                    <div className="flex flex-row items-center gap-lessonG-regular">
                                        <p className="text-lesson-header font-semibold">{lesson?.title}</p>
                                        <FavoriteButton className="w-auto h-[2.2cqw]" isFavorite={isFavorite} setIsFavorite={setIsFavorite} lessonId={id!} />
                                    </div>
                                    <p className="text-lesson-default text-hint">{lesson?.description}</p>
                                </div>

                                <div className="flex flex-row flex-wrap gap-lessonG-large">
                                    <div className="cursor-pointer" onClick={toAutorProfilePage}>
                                        <LessonInformationElement title={t("Lesson.Author")} info={lesson?.authorName} img={lesson?.authorAvatar} SvgElement={PersonIcon} />
                                    </div>
                                    <LessonInformationElement title={t("Lesson.Cards")} info={lesson?.cards?.length + ""} SvgElement={CardsSetIcon} />
                                    {lesson?.lastRepetitionAt ?
                                        <LessonInformationElement title={t("Lesson.LastRepetition")} info={DateFormatter.toAbsolute(lesson?.lastRepetitionAt)} SvgElement={ClockIcon} />
                                        : <LessonInformationElement title={t("Lesson.Created")} info={DateFormatter.toAbsolute(lesson?.createdAt)} SvgElement={CalendarIcon} />}
                                </div>
                            </div>
                            <div className="flex flex-col gap-lessonG-medium w-[20%] items-center">
                                <div className="flex flex-row w-full justify-end">
                                    <CircularProgressBar className="w-[10cqw] p-[0.6cqw]" progress={lesson?.progress}
                                        bgColor="#e5e7eb" fgColor="var(--color-accent)" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {isAccessOpen &&
                        <>
                            <div className="flex flex-col">
                                <p className="text-lesson-title font-semibold">{t("Lesson.AccessTitle")}</p>
                                <p className="textlesson-default font-normal text-hint">{t("Lesson.AccessDescription")}</p>
                            </div>

                            <LessonAccessSettings isEnabled={isAccessOpen} lessonId={lesson?.id} privacy={lesson?.privacy} onClose={() => setIsAccessOpen(false)} 
                                className="relative flex flex-row w-full justify-between bg-white rounded-large shadow-default p-lessonCS-large" />
                        </>
                    }

                    <div className="flex flex-col">
                        <p className="text-lesson-title font-semibold">{t("Lesson.TeachingMethodTitle")}</p>
                        <p className="textlesson-default font-normal text-hint">{t("Lesson.TeachingMethodDescription")}</p>
                    </div>

                    <div className="flex w-full flex-col gap-[2vh]">
                        <div className="w-full overflow-hidden -m-[1.5vh] p-[1.5vh]">
                            <div className="flex w-full transition-transform duration-500 ease-in-out gap-[3vh]"
                                style={{ transform: `translateX(calc(-${currentMethodPage * 100}% - ${currentMethodPage * 3}vh))` }}>

                                {Array.from({ length: totalMethodPages }).map((_, pageIndex) => {
                                    const pageMethods = methods.slice(
                                        pageIndex * ITEMS_PER_PAGE,
                                        (pageIndex + 1) * ITEMS_PER_PAGE
                                    );

                                    return (
                                        <div key={pageIndex} className="grid grid-cols-3 content-start w-full shrink-0 gap-lessonCS-small">
                                            {pageMethods.map((method, index) => (
                                                <TeachingMethodElement
                                                    key={`${pageIndex}-${index}`}
                                                    title={t(`TeachingMethod.${method}.title`)}
                                                    description={t(`TeachingMethod.${method}.description`)}
                                                    onClick={() => onTeachingMethodClick(method)}
                                                />
                                            ))}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {totalMethodPages > 1 && (
                            <div className="flex w-full items-center justify-center gap-2">
                                {Array.from({ length: totalMethodPages }).map((_, index) => (
                                    <button key={index} onClick={() => setCurrentMethodPage(index)}
                                        className={`h-[1vh] rounded-full transition-all duration-300 
                                             ${currentMethodPage === index
                                                ? "w-[3vh] bg-accent"
                                                : "w-[1vh] bg-hint/30 hover:bg-hint/50"
                                            }`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col">
                        <p className="text-lesson-title font-semibold">{t("Lesson.ListOfCardsTitle")}</p>
                        <p className="textlesson-default font-normal text-hint">{t("Lesson.ListOfCardsDescription")}</p>
                    </div>

                    <CardsTable cardsWithProgress={lesson?.cards} lessonId={lesson.id} memorizationType={lesson.memorizationType} />
                </div>
            </div>
        </div >
    )
}

type LIEProps = {
    title: string;
    info: string | null | undefined;
    SvgElement?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    img?: string | null | undefined;
};

function LessonInformationElement({ title, info, SvgElement, img }: LIEProps) {
    const [isImgError, setImgError] = useState(false);

    useEffect(() => {
        setImgError(false);
    }, [img]);

    return (
        <div className="flex flex-row items-center gap-lessonG-regular">
            <div className="relative w-[4cqw] h-[4cqw]">
                {img && !isImgError ? (<img className="w-full h-full rounded-full select-none bg-text/5" src={img}
                    onError={() => setImgError(true)} />)
                    : (<div className="w-full h-full rounded-lesson-small bg-text/5"></div>)}

                {SvgElement && (!img || isImgError) && (<SvgElement className="overflow-visible absolute top-1/2 left-1/2 w-1/2 h-1/2
                 -translate-x-1/2 -translate-y-1/2 text-hint"></SvgElement>)}
            </div>

            <div className="flex flex-col">
                <p className="text-lesson-default text-hint">{title}</p>
                <p className="text-lesson-default">{info}</p>
            </div>
        </div>
    )
}

type TMEProps = {
    className?: string
    title: string
    description: string
    onClick?: () => void
}

function TeachingMethodElement({ className, title, description, onClick }: TMEProps) {
    return (
        <div className={`bg-primary w-full shadow-default rounded-lesson-large cursor-pointer
        flex flex-col p-lessonCS-medium gap-lessonCS-small ${className}`} onClick={onClick}>
            <div className="flex flex-row gap-lessonG-regular">
                <div className="w-[4cqw] h-[4cqw] p-[1cqw] rounded-lesson-small bg-accent/10">
                    <PlanetIcon className="w-full h-full text-accent" />
                </div>
            </div>
            <div className="flex flex-col gap-lessonG-regular">
                <p className="text-lesson-default font-semibold">{title}</p>
                <p className="text-lesson-small text-hint">{description}</p>
            </div>
        </div>
    )
}

type CTProps = {
    cardsWithProgress: CardWithProgressResponse[];
    lessonId: string;
    memorizationType: LearningMemorizationType;
}

function CardsTable({ cardsWithProgress, lessonId, memorizationType }: CTProps) {
    const [query, setQuery] = useState("");
    const [isMemorizationOpen, setIsMemorizationOpen] = useState(false);

    const [isTermVisible, setTermVisible] = useState(true);
    const [isDefinitionVisible, setDefinitionVisible] = useState(true);
    const [visibleTerms, setVisibleTerms] = useState<Record<string, boolean>>({});
    const [visibleDefinitions, setVisibleDefinitions] = useState<Record<string, boolean>>({});

    const [activeTab, setActiveTab] = useState<"all" | CardProgressStatusType>("all");
    const { t } = useTranslation();

    const counts = useMemo(() => ({
        all: cardsWithProgress.length,
        new: cardsWithProgress.filter(c => c.progress.status == CardProgressStatusType.New).length,
        learning: cardsWithProgress.filter(c => c.progress.status == CardProgressStatusType.Learning).length,
        relearning: cardsWithProgress.filter(c => c.progress.status == CardProgressStatusType.Relearning).length,
        review: cardsWithProgress.filter(c => c.progress.status == CardProgressStatusType.Review).length,
    }), [cardsWithProgress]);

    const filtered = useMemo(() => cardsWithProgress
        .filter(c => activeTab === "all" || c.progress.status === activeTab)
        .filter(c => query === "" ||
            c.card?.term?.toLowerCase().includes(query.toLowerCase()) ||
            c.card?.definition?.toLowerCase().includes(query.toLowerCase())
        ),
        [cardsWithProgress, activeTab, query]);

    const tabs: { key: "all" | CardProgressStatusType; isEnabled: boolean; label: string }[] = [
        { key: "all", isEnabled: true, label: `${t("Lesson.All")} · ${counts.all}` },
        { key: CardProgressStatusType.Learning, isEnabled: counts.learning > 0, label: `${t("Lesson.Learning")} · ${counts.learning}` },
        { key: CardProgressStatusType.Relearning, isEnabled: counts.relearning > 0, label: `${t("Lesson.Relearning")} · ${counts.relearning}` },
        { key: CardProgressStatusType.Review, isEnabled: counts.review > 0, label: `${t("Lesson.Review")} · ${counts.review}` },
        { key: CardProgressStatusType.New, isEnabled: counts.new > 0, label: `${t("Lesson.New")} · ${counts.new}` },
    ];

    const [imageSize, setImageSize] = useState<"small" | "medium" | "large" | "full">("small");

    const handleImageLeftClick = () => {
        setImageSize(prev => {
            if (prev === "small") return "medium";
            if (prev === "medium") return "large";
            if (prev === "large") return "full";
            return "small";
        });
    };

    const handleImageRightClick = (e: React.MouseEvent) => {
        e.preventDefault();
        setImageSize(prev => {
            if (prev === "full") return "large";
            if (prev === "large") return "medium";
            if (prev === "medium") return "small";
            return "full";
        })
    }

    const toggleTermForCard = (cardId: number) => {
        setVisibleTerms(prev => ({
            ...prev,
            [cardId]: !(prev[cardId] ?? isTermVisible),
        }));
    };

    const toggleDefinitionForCard = (cardId: number) => {
        setVisibleDefinitions(prev => ({
            ...prev,
            [cardId]: !(prev[cardId] ?? isDefinitionVisible),
        }));
    };

    const handleToggleTermVisibility = () => {
        setTermVisible(prev => {
            const next = !prev;
            setVisibleTerms({});
            return next;
        });
    };

    const handleToggleDefinitionVisibility = () => {
        setDefinitionVisible(prev => {
            const next = !prev;
            setVisibleDefinitions({});
            return next;
        });
    };

    const IMAGE_SIZE_CLASSES = {
        small: "h-[4cqw] w-[6cqw]",
        medium: "h-[8cqw] w-[12cqw]",
        large: "h-[14cqw] w-[21cqw]",
        full: "w-full h-auto object-contain"
    };

    const visibleIconClassName = "w-[1.5cqw] aspect-square text-text/30 hover:text-text/50 transition-colors cursor-pointer select-none";
    const hiddenTextClassName = "text-transparent bg-hint/65 cursor-pointer select-none";

    return (
        <div className="flex flex-col gap-lessonG-medium">
            <div className="flex flex-row justify-between items-center flex-wrap gap-lessonG-regular h-[4.5cqw]">
                <div className="flex flex-row gap-lessonG-regular flex-wrap h-full p-[0.5cqw] 
                rounded-lesson-medium bg-primary border-[0.2cqw] border-hint/15">
                    {tabs.map(tab => (tab.isEnabled &&
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`text-lesson-small font-semibold px-lessonSS-medium 
                            rounded-lesson-small transition-colors cursor-pointer select-none
                            ${activeTab === tab.key ? "bg-accent text-white" : "text-hint hover:bg-text/5"}`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-row gap-lessonG-regular h-full">
                    <div className="relative w-[24cqw] text-text/90">
                        <SearchIcon className="absolute top-1/2 left-[1.4cqw] -translate-y-1/2 w-[1.7cqw] aspect-square text-text/40" />
                        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Lesson.CardSearch")}
                            className="w-full bg-primary text-lesson-default pl-[3.8cqw] h-full px-lessonSS-medium rounded-lesson-medium
                            border-[0.2cqw] border-hint/15 outline-none placeholder:text-text/40"/>
                    </div>
                    <div className="relative h-full flex items-center">
                        <SettingIcon className="w-[2.5cqw] aspect-square text-text/30 hover:text-text/50 transition-colors cursor-pointer"
                            onClick={() => setIsMemorizationOpen(prev => !prev)} />
                        {isMemorizationOpen && (
                            <MemorizationTypeSettings lessonId={lessonId} currentType={memorizationType}
                                onClose={() => setIsMemorizationOpen(false)} />
                        )}
                    </div>
                </div>
            </div>

            <div className="flex flex-col bg-white rounded-large shadow-default overflow-hidden">
                <div className="grid bg-hint/9 grid-cols-[3cqw_1fr_1.6fr_12cqw_14cqw_14cqw] px-lessonCS-medium py-lessonCS-small 
                text-lesson-small text-hint font-semibold border-b border-text/5">
                    <p>#</p>
                    <div className="flex flex-row items-center gap-[0.8cqw]">
                        <p>{t("Lesson.Term")}</p>
                        {isTermVisible ?
                            <InvisibleIcon className={visibleIconClassName} onClick={handleToggleTermVisibility} /> :
                            <VisibleIcon className={visibleIconClassName} onClick={handleToggleTermVisibility} />}
                    </div>
                    <div className="flex flex-row items-center gap-[0.8cqw]">
                        <p>{t("Lesson.Definition")}</p>
                        {isDefinitionVisible ?
                            <InvisibleIcon className={visibleIconClassName} onClick={handleToggleDefinitionVisibility} /> :
                            <VisibleIcon className={visibleIconClassName} onClick={handleToggleDefinitionVisibility} />}
                    </div>
                    <p>{t("Lesson.Status")}</p>
                    <p>{t("Lesson.Coefficient")}</p>
                    <p>{t("Lesson.NextRepeat")}</p>
                </div>

                {filtered.map((cardWithProgress, index) => {
                    const cardId = cardWithProgress.card.id;
                    const termVisible = visibleTerms[cardId] ?? isTermVisible;
                    const definitionVisible = visibleDefinitions[cardId] ?? isDefinitionVisible;

                    const status = formateProgressStatus(cardWithProgress.progress.status, cardWithProgress.progress.percent);

                    const nextRepetitionAt = cardWithProgress.progress.nextRepetitionAt;
                    const isFutureRepetition = nextRepetitionAt ? new Date(nextRepetitionAt) > new Date() : false;

                    return (
                        <div key={index} className="grid grid-cols-[3cqw_1fr_1.6fr_12cqw_14cqw_14cqw] items-center px-lessonCS-medium
                     py-lessonCS-small border-b border-text/5 last:border-b-0">
                            <p className="text-lesson-small text-hint">{index + 1}</p>

                            <div className="flex flex-col gap-[0.5cqw] py-[0.2cqw]">
                                {cardWithProgress.card?.term && (
                                    <div className="flex items-center gap-[0.6cqw]">
                                        <p className={`text-lesson-default transition-colors duration-200 rounded-lesson-small ${termVisible ? "" : hiddenTextClassName}`}
                                            onClick={termVisible ? undefined : () => toggleTermForCard(cardId)}>
                                            {cardWithProgress.card.term}
                                        </p>
                                        {cardWithProgress.card?.termAudioUrl && (
                                            <AudioButton src={cardWithProgress.card.termAudioUrl} />
                                        )}
                                    </div>
                                )}
                                {cardWithProgress.card?.termImageUrl && (
                                    <div className="relative w-fit h-fit">
                                        <img
                                            src={cardWithProgress.card.termImageUrl}
                                            onClick={handleImageLeftClick}
                                            onContextMenu={handleImageRightClick}
                                            className={`${IMAGE_SIZE_CLASSES[imageSize]} object-cover rounded-lesson-small border border-hint/20 bg-hint/20 
                                            cursor-pointer transition-all duration-200 ease-in-out origin-top-left select-none
                                            ${termVisible ? "opacity-100" : "opacity-0"}`}
                                        />

                                        <div
                                            className={`absolute inset-0 rounded-lesson-small bg-hint/75 transition-opacity duration-200
                                            ${termVisible ? "opacity-0 pointer-events-none" : "opacity-100 cursor-pointer"}`}
                                            onClick={() => toggleTermForCard(cardId)} />
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-col gap-[0.5cqw] py-[0.2cqw]">
                                {cardWithProgress.card?.definition && (
                                    <div className="flex items-center gap-[0.6cqw]">
                                        <p className={`text-lesson-default transition-colors duration-200 rounded-lesson-small ${definitionVisible ? "text-hint" : hiddenTextClassName}`}
                                            onClick={definitionVisible ? undefined : () => toggleDefinitionForCard(cardId)}>
                                            {cardWithProgress.card.definition}
                                        </p>

                                        {cardWithProgress.card?.definitionAudioUrl && (
                                            <AudioButton src={cardWithProgress.card.definitionAudioUrl} />
                                        )}
                                    </div>
                                )}
                                {cardWithProgress.card?.definitionImageUrl && (
                                    <div className="relative w-fit h-fit">
                                        <img
                                            src={cardWithProgress.card.definitionImageUrl}
                                            onClick={handleImageLeftClick}
                                            onContextMenu={handleImageRightClick}
                                            className={`${IMAGE_SIZE_CLASSES[imageSize]} block object-cover rounded-lesson-small border border-hint/20
                                            cursor-pointer transition-all duration-200 ease-in-out origin-top-left select-none
                                            ${definitionVisible ? "opacity-100" : "opacity-0"}`}
                                        />

                                        <div
                                            className={`absolute inset-0 rounded-lesson-small bg-hint/75 transition-opacity duration-200
                                            ${definitionVisible ? "opacity-0 pointer-events-none" : "opacity-100 cursor-pointer"}`}
                                            onClick={() => toggleDefinitionForCard(cardId)} />
                                    </div>
                                )}
                            </div>
                            <div>
                                <span className={`text-lesson-small font-semibold py-lessonSS-small px-lessonSS-medium rounded-lesson-small
                                 ${STATUS_STYLE[status]}`}>
                                    {status}
                                </span>
                            </div>

                            <div className="flex flex-row items-center gap-lessonG-regular">
                                <div className="w-[8cqw] h-[0.7cqw] rounded-full bg-text/10 overflow-hidden">
                                    {cardWithProgress.progress.stability !== null && (
                                        <div className={`h-full rounded-full ${PROGRESS_COLOR[status]}`}
                                            style={{ width: `${cardWithProgress.progress.percent}%` }} />
                                    )}
                                </div>
                                <p className="text-lesson-small font-semibold">{cardWithProgress.progress.percent}%</p>
                            </div>

                            <p className={`text-lesson-small ${nextRepetitionAt ? isFutureRepetition ?
                                "text-green-500 font-semibold" : "text-red-500 font-semibold" : "text-hint"}`}>
                                {nextRepetitionAt ?
                                    DateFormatter.toNearest(nextRepetitionAt) : "—"}
                            </p>
                        </div>
                    )
                })}

                {filtered.length === 0 && (
                    <p className="text-lesson-default text-hint text-center py-lessonCS-medium">{t("UI.NoResults")}</p>
                )}
            </div>
        </div>
    )
}
