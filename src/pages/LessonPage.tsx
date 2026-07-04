import type { TextWithRoute } from "@app-types/TextWithRoute";
import CalendarIcon from "@components/icons/calendar";
import CardsSetIcon from "@components/icons/cardsSet";
import ClockIcon from "@components/icons/clock";
import PersonIcon from "@components/icons/person";
import PlanetIcon from "@components/icons/planet";
import SearchIcon from "@components/icons/search";
import CircularProgressBar from "@components/ui/CircularProgressBar";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

type props = {
    routes: TextWithRoute[];
    tags: TextWithRoute[];

    privasy: string;
    title: string;
    description: string;

    author: string;
    authorPictureUrl: string;

};

type TeachingMethodElementType = {
    title: string;
    description: string;
}

type CardStatus = "new" | "learning" | "learned";

type CardListItem = {
    id: number;
    term: string;
    definition: string;
    status: CardStatus;
    coefficient: number | null;
    nextRepeat: string;
    nextRepeatUrgent?: boolean;
};

const STATUS_LABEL: Record<CardStatus, string> = {
    new: "Нове",
    learning: "На вивченні",
    learned: "Засвоєно",
};

const STATUS_STYLE: Record<CardStatus, string> = {
    new: "bg-blue-500/10 text-blue-600",
    learning: "bg-amber-500/10 text-amber-600",
    learned: "bg-emerald-500/10 text-emerald-600",
};

const PROGRESS_COLOR: Record<CardStatus, string> = {
    new: "bg-hint/20",
    learning: "bg-amber-500",
    learned: "bg-emerald-500",
};

export default function LessonPage() {
    const { t } = useTranslation();
    
    const routes: TextWithRoute[] = [
        { text: "Урок 1", route: "/lesson/1" },
        { text: "Урок 2", route: "/lesson/2" },
    ];

    const tags: TextWithRoute[] = [
        { text: "Іноземні мови", route: "/tags/1" },
        { text: "English → Spanish", route: "/tags/2" },
    ];

    const privasy: string = "Приватний";
    const title: string = "Вступ до іноземних мов";
    const description: string = "У цьому уроці ми розглянемо основи іноземних мов, їх важливість та методи вивчення.";

    const author: string = "John Doed";
    const authorPictureUrl: string = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSSd-q6p8sT9otzynVQXy2kTz1OFhSQg8aP2_uOm3gset5E7f4zOWVQFq0&s=10";
    const createdAt: string = "16 квітня 2026";
    const cardsCount: number = 10;
    const openedAt: string = "Вчора, 21:40";
    const progress: number = 60;

    const teachMetods: TeachingMethodElementType[] = [
        { title: "Флеш-картки", description: "Класичний перегляд «термін → визначення» з оцінкою пам'яті після кожної картки." },
        { title: "Вивчення", description: "Оберіть правильне визначення серед кількох варіантів — швидка перевірка знань. " },
        { title: "Написання", description: "Введіть відповідь вручну — тренує орфографію та точне запам'ятовування. " },
        { title: "Аудіювання", description: "Слухайте вимову та вводьте почуте слово — для розвитку сприйняття на слух. " },
        { title: "Змішаний режим", description: "Чергування всіх типів завдань в одній сесії для максимального залучення пам'яті. " },
        { title: "Швидкий повтор", description: "Лише картки, термін повторення яких настав сьогодні — 5 хвилин на день. " }
    ]

    const cardsList: CardListItem[] = [
        { id: 1, term: "Efimero", definition: "lasting for a very short time", status: "learned", coefficient: 94, nextRepeat: "через 12 днів" },
        { id: 2, term: "Perspicaz", definition: "having keen insight", status: "learning", coefficient: 61, nextRepeat: "сьогодні", nextRepeatUrgent: true },
        { id: 3, term: "Ambiguo", definition: "open to more than one interpretation", status: "learning", coefficient: 48, nextRepeat: "сьогодні", nextRepeatUrgent: true },
        { id: 4, term: "Inequívoco", definition: "leaving no doubt", status: "new", coefficient: null, nextRepeat: "не вивчено" },
        { id: 5, term: "Meticuloso", definition: "showing great attention to detail", status: "learned", coefficient: 88, nextRepeat: "через 8 днів" },
        { id: 6, term: "Resiliencia", definition: "capacity to recover quickly", status: "learning", coefficient: 35, nextRepeat: "прострочено · 2 дні", nextRepeatUrgent: true },
    ];

    const tagStyle = `text-lesson-small text-accent py-lessonSS-small px-lessonSS-medium gap-lessonG-regular
    rounded-lesson-small bg-accent/8 font-semibold select-none cursor-pointer`;

    return (
        <div className={`@container flex flex-col items-center py-[1vw]}`}>
            <div className="@container w-[clamp(30vw,55rem,90vw)]">
                <div className="flex flex-col gap-lessonG-medium text-text py-lessonG-medium">
                    <div className="flex flex-col gap-lessonG-regular">
                        <div className="flex flex-row gap-lessonG-regular text-lesson-small text-hint font-semibold select-none cursor-pointer">
                            {routes.map((route, index) => index != routes.length - 1 ?
                                (<><p key={index}>{route.text}</p><p className="font-normal">/</p></>) :
                                (<p className="text-text" key={index}>{route.text}</p>)
                            )}
                        </div>

                        <div className="flex flex-row w-full justify-between bg-white rounded-large shadow-default p-lessonCS-large">
                            <div className="flex flex-col gap-lessonG-medium w-[80%]">
                                <div className="flex flex-row gap-lessonG-regular">
                                    {tags.map((tag, index) =>
                                        (<p className={tagStyle} key={index}>{tag.text}</p>))}
                                    <p className={tagStyle + " cursor-default! text-hint bg-hint/20"}>{privasy}</p>
                                </div>

                                <div className="flex flex-col gap-lessonG-regular">
                                    <p className="text-lesson-header font-semibold">{title}</p>
                                    <p className="text-lesson-default text-hint">{description}</p>
                                </div>

                                <div className="flex flex-row flex-wrap gap-lessonG-large">
                                    <LessonInformationElement title={t("Lesson.Author")} info={author} img={authorPictureUrl} SvgElement={PersonIcon} />
                                    <LessonInformationElement title={t("Lesson.Cards")} info={cardsCount + ""} SvgElement={CardsSetIcon} />
                                    <LessonInformationElement title={t("Lesson.Created")} info={createdAt} SvgElement={CalendarIcon} />
                                    {openedAt && <LessonInformationElement title={t("Lesson.LastRepetition")} info={openedAt} SvgElement={ClockIcon} />}
                                </div>
                            </div>
                            <div className="flex flex-col gap-lessonG-medium w-[20%] items-center">
                                <div className="flex flex-row w-full justify-end">
                                    <CircularProgressBar className="w-[10cqw] p-[0.6cqw]" progress={progress}
                                        bgColor="#e5e7eb" fgColor="var(--color-accent)" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col">
                        <p className="text-lesson-title font-semibold">{t("Lesson.TeachingMethodTitle")}</p>
                        <p className="textlesson-default font-normal text-hint">{t("Lesson.TeachingMethodDescription")}</p>
                    </div>

                    <div className="grid grid-cols-3 w-full gap-lessonCS-small">
                        {teachMetods.map((method, index) => <TeachingMethodElement key={index} {...method} />)}
                    </div>

                    <div className="flex flex-col">
                        <p className="text-lesson-title font-semibold">{t("Lesson.ListOfCardsTitle")}</p>
                        <p className="textlesson-default font-normal text-hint">{t("Lesson.ListOfCardsDescription")}</p>
                    </div>

                    <CardsTable cards={cardsList} />
                </div>
            </div>
        </div >
    )
}

type LIEProps = {
    title: string;
    info: string;
    SvgElement?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    img?: string;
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
}

function TeachingMethodElement({ className, title, description }: TMEProps) {
    return (
        <div className={`bg-primary w-full shadow-default rounded-lesson-large
        flex flex-col p-lessonCS-medium gap-lessonCS-small ${className}`}>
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

type CardsTableProps = {
    cards: CardListItem[];
}

function CardsTable({ cards }: CardsTableProps) {
    const [query, setQuery] = useState("");
    const [activeTab, setActiveTab] = useState<"all" | CardStatus>("all");
    const { t } = useTranslation();

    const counts = useMemo(() => ({
        all: cards.length,
        new: cards.filter(c => c.status === "new").length,
        learning: cards.filter(c => c.status === "learning").length,
        learned: cards.filter(c => c.status === "learned").length,
    }), [cards]);

    const filtered = useMemo(() => cards
        .filter(c => activeTab === "all" || c.status === activeTab)
        .filter(c => c.term.toLowerCase().includes(query.toLowerCase())
            || c.definition.toLowerCase().includes(query.toLowerCase())),
        [cards, activeTab, query]);

    const tabs: { key: "all" | CardStatus; label: string }[] = [
        { key: "all", label: `${t("Lesson.All")} · ${counts.all}` },
        { key: "learning", label: `${t("Lesson.Learning")} · ${counts.learning}` },
        { key: "learned", label: `${t("Lesson.Learned")} · ${counts.learned}` },
        { key: "new", label: `${t("Lesson.New")} · ${counts.new}` },
    ];

    return (
        <div className="flex flex-col gap-lessonG-medium">
            <div className="flex flex-row justify-between items-center flex-wrap gap-lessonG-regular h-[4.5cqw]">
                <div className="flex flex-row gap-lessonG-regular flex-wrap h-full p-[0.5cqw] 
                rounded-lesson-medium bg-primary border-[0.2cqw] border-hint/15">
                    {tabs.map(tab => (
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

                <div className="relative w-[24cqw] text-text/90 h-full">
                    <SearchIcon className="absolute top-1/2 left-[1.4cqw] -translate-y-1/2 w-[1.7cqw] aspect-square text-text/40" />
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t("Lesson.CardSearch")}
                        className="w-full bg-primary text-lesson-default pl-[3.8cqw] h-full px-lessonSS-medium rounded-lesson-medium
                        border-[0.2cqw] border-hint/15 outline-none placeholder:text-text/40"
                    />
                </div>
            </div>

            <div className="flex flex-col bg-white rounded-large shadow-default overflow-hidden">
                    <div className="grid bg-hint/9 grid-cols-[3cqw_1fr_1.6fr_12cqw_14cqw_14cqw] px-lessonCS-medium py-lessonCS-small 
                text-lesson-small text-hint font-semibold border-b border-text/5">
                    <p>#</p>
                    <p>{t("Lesson.Term")}</p>
                    <p>{t("Lesson.Definition")}</p>
                    <p>{t("Lesson.Status")}</p>
                    <p>{t("Lesson.Coefficient")}</p>
                    <p>{t("Lesson.NextRepeat")}</p>
                </div>

                {filtered.map((card, index) => (
                    <div key={card.id} className="grid grid-cols-[3cqw_1fr_1.6fr_12cqw_14cqw_14cqw] items-center px-lessonCS-medium
                     py-lessonCS-small border-b border-text/5 last:border-b-0">
                        <p className="text-lesson-small text-hint">{index + 1}</p>

                        <p className="text-lesson-default">{card.term}</p>

                        <p className="text-lesson-default text-hint">{card.definition}</p>

                        <div>
                            <span className={`text-lesson-small font-semibold py-lessonSS-small px-lessonSS-medium rounded-lesson-small
                                 ${STATUS_STYLE[card.status]}`}>
                                {STATUS_LABEL[card.status]}
                            </span>
                        </div>

                        <div className="flex flex-row items-center gap-lessonG-regular">
                            <div className="w-[8cqw] h-[0.7cqw] rounded-full bg-text/10 overflow-hidden">
                                {card.coefficient !== null && (
                                    <div className={`h-full rounded-full ${PROGRESS_COLOR[card.status]}`}
                                        style={{ width: `${card.coefficient}%` }} />
                                )}
                            </div>
                            <p className="text-lesson-small font-semibold">{card.coefficient !== null ? `${card.coefficient}%` : "—"}</p>
                        </div>

                        <p className={`text-lesson-small ${card.nextRepeatUrgent ? "text-red-500 font-semibold" : "text-hint"}`}>
                            {card.nextRepeat}
                        </p>
                    </div>
                ))}

                {filtered.length === 0 && (
                    <p className="text-lesson-default text-hint text-center py-lessonCS-medium">{t("UI.NoResults")}</p>
                )}
            </div>
        </div>
    )
}