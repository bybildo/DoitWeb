import { useTranslation } from "react-i18next";

import BellIcon from "./icons/bell";
import TextInputDefault from "./ui/TextInputDefault";
import FireSeries from "./ui/FireSeries";
import SearchIcon from "./icons/search";
import ArrowShortIcon from "./icons/arrowShort";

export default function SiteCap({ className = "" }) {
    const { t } = useTranslation();

    return (
        <div className={`bg-backround fixed top-0 right-0 h-[3.4vw]
        flex items-center justify-between ${className}`}>
            <TextInputDefault icon={SearchIcon} className="ml-[2vw] w-[30vw] h-[60%] text-[1.1vw]" placeholder={t('Cap.TextInput')} />
            <div className="h-[100%] flex items-center flex-row gap-[1.2vw] pr-[1vw]">
                <FireSeries className="hover:border-white/20 transition-colors duration-200" />
                <BellIcon className="h-[45%] w-[1.5vw] text-text/55 hover:text-text/70 transition-colors duration-200" isActive={true} />
                <div className="flex flex-row items-center gap-[0.6vw]">
                    <div className="w-[2.2vw] aspect-square bg-blue-950 rounded-[25%]"> </div>
                    <p className="text-default text-[1.1vw] -mt-[0.1vh] select-none text-text/95">Alex</p>
                    <ArrowShortIcon className="w-[0.8vw]  h-auto text-text" />
                </div>
            </div>
        </div>
    )
}

