import TextInputDefault from "./TextInputDefault";
import SearchIcon from "@components/icons/search";
import CheckIcon from "@components/icons/check";
import { t } from "i18next";
import { useTranslation } from "react-i18next";

type Props = {
    isOpen: boolean;
    dropdownClassName?: string;
    searchTopic: string;
    setSearchTopic: (value: string) => void;
    sortedItems: string[];
    selected: string;
    handleSelect: (item: string) => void;
    maxVisibleItems: number;
    translatePath?: string;
};

export default function DropdownDefault({
    isOpen,
    dropdownClassName = "",
    searchTopic,
    setSearchTopic,
    sortedItems,
    selected,
    handleSelect,
    maxVisibleItems,
    translatePath
}: Props) {
    const { t } = useTranslation();

    return (
        <div className={`absolute left-0 min-w-full z-50 mt-[1cqw]
                bg-primary rounded-[0.8cqw] shadow-default transition-[opacity,scale,pointer-events]
                ${isOpen ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"}
                overflow-hidden ${dropdownClassName}`}>
            <div className="absolute h-[5.8cqw] left-0 right-0 z-[55] flex items-center mr-[1.2cqw] bg-primary">
                <TextInputDefault type="outline" placeholder="Search..."
                    leftIconClassName="mb-[0.1cqw] w-auto h-[1.5cqw]"
                    className={`w-full mx-[1.2cqw] px-[0.8cqw] py-[0.8vw] h-[3.5cqw] 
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
                            <span>{translatePath ? t(`${translatePath}.${item}`) : item}</span>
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
    );
}