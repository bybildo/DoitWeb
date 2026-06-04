import ArrowShortIcon from "@components/icons/arrowShort";
import { useState, useRef, useEffect } from "react";
import TextInputDefault from "./TextInputDefault";
import SearchIcon from "@components/icons/search";
import CheckIcon from "@components/icons/check";
import { t } from "i18next";

type Props = {
    items: string[];
    onSelect?: (item: string) => void;
    className?: string;
    buttonClassName?: string;
    dropdownClassName?: string;
    arrowClassName?: string;
    children?: React.ReactNode;
    type?: "shadow" | "outline";
    maxVisibleItems?: number; // Максимальна кількість елементів до появи скролу
};

export default function DropdownScrollable({
    items,
    children,
    onSelect,
    className = "",
    buttonClassName = "",
    dropdownClassName = "",
    type = "shadow",
    arrowClassName = "h-auto w-[1.2cqw]",
    maxVisibleItems = 5
}: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [sortedItems, setSortedItems] = useState(items);
    const [searchTopic, setSearchTopic] = useState("");
    const [selected, setSelected] = useState(items[0] || "");
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const sorted = items.filter(item => item.toLowerCase().includes(searchTopic.toLowerCase()));
        setSortedItems(sorted);
    }, [items, searchTopic]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (item: string) => {
        setSelected(item);
        setIsOpen(false);
        if (onSelect) onSelect(item);
    }

    return (
        <div ref={dropdownRef} className={`relative inline-block w-max ${className}`}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
            linear-style min-w-full h-full px-[1vw] font-medium
            flex items-center justify-between gap-[0.5vw]
            transition-[transform]
            text-text font-default 
            ${buttonClassName}
            ${type === "shadow"
                        ? "shadow-default/15"
                        : "outline-[0.2cqw] outline-hint/30"
                    }        `}>
                <div className="flex items-center">
                    {children}
                    <span>{selected}</span>
                </div>
                <ArrowShortIcon
                    className={`shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""} ${arrowClassName}`}
                />
            </button>

            {isOpen && (
                <div className={`absolute left-0 min-w-full z-50 mt-[1cqw]
                bg-primary rounded-[0.8cqw] shadow-default
                overflow-hidden ${dropdownClassName}`}>
                    <div className="absolute h-[5.8cqw] left-0 right-0 z-[55] flex items-center mr-[1.2cqw] bg-primary">
                        <TextInputDefault type="outline" placeholder="Search..."
                            leftIconClassName="mb-[0.1cqw] w-auto h-[1.5cqw]"
                            className={`w-auto mx-[1.2cqw] px-[0.8cqw] py-[0.8vw] h-[3.5cqw] 
                        rounded-[0.8cqw] text-[1.5cqw]!`} icon={SearchIcon} value={searchTopic} onChange={setSearchTopic}>
                        </TextInputDefault>
                    </div>
                    <ul style={{ maxHeight: `calc(${maxVisibleItems} * 5.2cqw + 5.8cqw)` }}
                        className="flex flex-col pt-[5.8cqw] pb-[1cqw] gap-[1cqw] overflow-y-scroll 
                        [&::-webkit-scrollbar-thumb]:bg-hint/15!">
                        {sortedItems.map((item, index) => (
                            <li
                                key={index}
                                onClick={() => handleSelect(item)}
                                className={`
                            ml-[1.1cqw] mr-[1.2cqw] px-[1.1cqw] 
                            text-[1.5cqw] py-[1cqw]
                            font-default text-text cursor-pointer rounded-[0.8cqw]
                            transition-colors duration-150 flex items-center
                            ${selected === item ? "bg-accent/8 text-accent!" : "hover:bg-accent/4"}`}>
                                <div className="flex items-center justify-between w-full">
                                    <span>{item}</span>
                                    <CheckIcon className={`w-auto h-[2.1cqw] ${selected === item ? "block" : "hidden"}`} />
                                </div>
                            </li>
                        ))}
                        {
                            sortedItems.length === 0 && (
                                <li className="text-center text-hint text-[1.5cqw] py-[2cqw] px-[1.1cqw] select-none font-default">
                                    {t("UI.NoResults")}
                                </li>
                            )
                        }
                    </ul>
                </div>
            )}
        </div>
    );
}