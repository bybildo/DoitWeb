import ArrowShortIcon from "@components/icons/arrowShort";
import { useState, useRef, useEffect } from "react";
import DropdownDefault from "@components/ui/DropdownDefault";
import { useTranslation } from "react-i18next";
import { createPortal } from "react-dom";
type Props = {
    items: string[];
    className?: string;
    buttonClassName?: string;
    dropdownClassName?: string;
    arrowClassName?: string;
    children?: React.ReactNode;
    type?: "shadow" | "outline";
    maxVisibleItems?: number;
    searchString?: string;
    selected?: string;
    onSelect?: (item: string) => void;
    setSearchString?: (value: string) => void;
    translatePath?: string;
};

export default function SelectWithDropdown({
    items,
    children,
    className = "",
    buttonClassName = "",
    dropdownClassName = "",
    type = "shadow",
    arrowClassName = "h-auto w-[1.2cqw]",
    maxVisibleItems = 5,
    searchString: searchTopic = "",
    setSearchString: setSearchTopic = () => { },
    selected = "",
    onSelect = () => { },
    translatePath
}: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [sortedItems, setSortedItems] = useState(items);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const { t } = useTranslation();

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
        onSelect(item);
        setIsOpen(false);
    };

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
                    }`}>
                <div className="flex items-center">
                    {children}
                    <span>{translatePath ? t(`${translatePath}.${selected}`) : selected}</span>
                </div>
                <ArrowShortIcon
                    className={`shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""} ${arrowClassName}`}
                />
            </button>

            <DropdownDefault
                isOpen={isOpen}
                dropdownClassName={dropdownClassName}
                searchTopic={searchTopic}
                setSearchTopic={setSearchTopic}
                sortedItems={sortedItems}
                selected={selected}
                handleSelect={handleSelect}
                maxVisibleItems={maxVisibleItems}
                translatePath={translatePath}
            />
        </div>
    );
}