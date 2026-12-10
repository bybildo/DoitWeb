import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import PlanetIcon from "@components/icons/planet";
import type { TeachingMethodsType } from "@api/dtos";

type Props = {
    methods: (TeachingMethodsType | string)[];
    onMethodClick: (method: string) => void;
    title?: string;
    description?: string;
    itemsPerPage?: number;
    className?: string;
};

export default function TeachingMethodsSection({
    methods,
    onMethodClick,
    title,
    description,
    itemsPerPage = 6,
    className = "",
}: Props) {
    const { t } = useTranslation();
    const [currentPage, setCurrentPage] = useState(0);

    const totalPages = Math.ceil(methods.length / itemsPerPage);

    useEffect(() => {
        if (currentPage >= totalPages && totalPages > 0) {
            setCurrentPage(0);
        }
    }, [currentPage, totalPages]);

    if (methods.length === 0) return null;

    return (
        <div className={`flex flex-col gap-lessonG-medium ${className}`}>
            <div className="flex flex-col">
                <p className="text-lesson-title font-semibold">
                    {title ?? t("Lesson.TeachingMethodTitle")}
                </p>
                <p className="text-lesson-default font-normal text-hint">
                    {description ?? t("Lesson.TeachingMethodDescription")}
                </p>
            </div>

            <div className="flex w-full flex-col gap-[2vh]">
                <div className="w-full overflow-hidden -m-[1.5vh] p-[1.5vh]">
                    <div
                        className="flex w-full transition-transform duration-500 ease-in-out gap-[3vh]"
                        style={{
                            transform: `translateX(calc(-${currentPage * 100}% - ${currentPage * 3}vh))`,
                        }}
                    >
                        {Array.from({ length: totalPages }).map((_, pageIndex) => {
                            const pageMethods = methods.slice(
                                pageIndex * itemsPerPage,
                                (pageIndex + 1) * itemsPerPage
                            );

                            return (
                                <div
                                    key={pageIndex}
                                    className="grid grid-cols-3 content-start w-full shrink-0 gap-lessonCS-small"
                                >
                                    {pageMethods.map((method) => (
                                        <TeachingMethodElement
                                            key={method}
                                            title={t(`TeachingMethod.${method}.title`)}
                                            description={t(`TeachingMethod.${method}.description`)}
                                            onClick={() => onMethodClick(method)}
                                        />
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {totalPages > 1 && (
                    <div className="flex w-full items-center justify-center gap-2">
                        {Array.from({ length: totalPages }).map((_, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => setCurrentPage(index)}
                                className={`h-[1vh] rounded-full transition-all duration-300 cursor-pointer
                                    ${currentPage === index
                                        ? "w-[3vh] bg-accent"
                                        : "w-[1vh] bg-hint/30 hover:bg-hint/50"
                                    }`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

type TMEProps = {
    className?: string;
    title: string;
    description: string;
    onClick?: () => void;
};

function TeachingMethodElement({ className = "", title, description, onClick }: TMEProps) {
    return (
        <div
            className={`bg-primary w-full shadow-default rounded-lesson-large cursor-pointer
            flex flex-col p-lessonCS-medium gap-lessonCS-small transition-transform duration-150 hover:scale-[1.01] ${className}`}
            onClick={onClick}
        >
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
    );
}