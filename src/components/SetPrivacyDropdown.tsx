import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";

import PlanetIcon from "@components/icons/planet";
import LockIcon from "@components/icons/lock";
import ArrowShortIcon from "@components/icons/arrowShort";
import SimpleButton from "@components/ui/SimpleButton";
import { PrivacyType } from "@api/dtos";
import { privacyIcon } from "@utils/UiHelper";

const OPTIONS = [
    { value: PrivacyType.Public, icon: privacyIcon(PrivacyType.Public), title: "Public", description: "PublicDescription" },
    { value: PrivacyType.Private, icon: privacyIcon(PrivacyType.Private), title: "Private", description: "PrivateDescription" },
];

type Props = {
    value?: PrivacyType;
    onChange?: (value: PrivacyType) => void;
    className?: string;
}

export default function SetPrivacyDropdown({ value = PrivacyType.Public, onChange, className = "" }: Props) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    const current = OPTIONS.find((o) => o.value === value) ?? OPTIONS[1];
    const CurrentIcon = current.icon;

    return (
        <div className={`relative ${className}`} ref={ref}>
            <SimpleButton
                className="rounded-[0.8cqw]! px-[1.5cqw]! h-[4.5cqw] text-addLesson-title! gap-[1cqw]"
                onClick={() => setOpen((prev) => !prev)}
            >
                <CurrentIcon className="w-[2cqw] h-[2cqw]" />
                <p className="text-addLesson-small font-semibold">
                    {t(`AddLesson.Privacy.${current.title}`)}
                </p>
                <ArrowShortIcon className={`w-auto h-[3.7cqw] transition-transform duration-200 ${open ? "rotate-90" : "rotate-270"}`} />
            </SimpleButton>

            <div
                className={`absolute right-0 top-[calc(100%+0.8cqw)] w-[33cqw] min-w-[260px] z-20
                rounded-[1.2cqw] bg-primary shadow-default p-[1.2cqw] flex flex-col gap-[0.8cqw]
                origin-top-right transition-all duration-200
                ${open ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"}`}
            >
                <p className="select-none text-hint font-default font-semibold text-addLesson-small px-[0.4cqw]">
                    {t("AddLesson.Privacy.Title")}
                </p>

                {OPTIONS.map(({ value: optValue, icon: Icon, title: _title, description: _description }) => {
                    const selected = optValue === value;
                    return (
                        <button
                            key={optValue}
                            type="button"
                            onClick={() => {
                                onChange?.(optValue);
                                setOpen(false);
                            }}
                            className="flex flex-row items-center gap-[1cqw] p-[0.8cqw] rounded-[0.8cqw]
                            hover:bg-secondary/40 transition-colors text-left"
                        >
                            <Icon className="w-[2cqw] h-[2cqw] text-text shrink-0" />
                            <div className="flex flex-col gap-[0.1cqw] flex-1">
                                <p className="select-none font-default font-semibold text-addLesson-default text-text">
                                    {t(`AddLesson.Privacy.${_title}`)}
                                </p>
                                <p className="select-none font-default font-normal text-addLesson-small text-hint">
                                    {t(`AddLesson.Privacy.${_description}`)}
                                </p>
                            </div>
                            <span
                                className={`w-[1.4cqw] h-[1.4cqw] min-w-[16px] min-h-[16px] rounded-full border-2 shrink-0
                                flex items-center justify-center transition-colors
                                ${selected ? "border-accent" : "border-hint/50"}`}
                            >
                                {selected && <span className="w-[0.7cqw] h-[0.7cqw] min-w-[8px] min-h-[8px] rounded-full bg-accent" />}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}