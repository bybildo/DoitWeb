import { useEffect, useRef, useState } from "react";
import DropdownDefault from "@components/ui/DropdownDefault";

type Props = {
    button: React.ReactNode;
    searchTopic: string;
    setSearchTopic: (value: string) => void;
    sortedItems: string[];
    selected: string;
    handleSelect: (item: string) => void;
    maxVisibleItems: number;
    className?: string;
    dropdownClassName?: string;
};

export default function ButtonWithDropdown({
    button,
    searchTopic,
    setSearchTopic,
    sortedItems,
    selected,
    handleSelect,
    maxVisibleItems,
    className = "",
    dropdownClassName = "",
}: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node))
                setIsOpen(false);
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div ref={ref} className={`relative inline-block ${className}`}>
            <div onClick={() => setIsOpen(prev => !prev)}>
                {button}
            </div>

            <DropdownDefault
                isOpen={isOpen}
                searchTopic={searchTopic}
                setSearchTopic={setSearchTopic}
                sortedItems={sortedItems}
                selected={selected}
                handleSelect={(item) => {
                    handleSelect(item);
                    setIsOpen(false);
                }}
                maxVisibleItems={maxVisibleItems}
                dropdownClassName={dropdownClassName}
            />
        </div>
    );
}