import { useNavigate, useLocation } from "react-router-dom"
import { useTranslation } from "react-i18next"

import VerticalMenuButton from "./ui/VerticalMenuButton"

import HouseIcon from "./icons/house"
import BookIcon from "./icons/book"
import FolderIcon from "./icons/folder"
import MedalIcon from "./icons/medal"
import SettingIcon from "./icons/setting"
import AccentLightButton from "./ui/AccentLightButton"
import LogoIcon from "./icons/logo"
import TooltipDefault from "./ui/TooltipDefault"
import { AchievementCodeType } from "@api/dtos"
import { useUnlockAchievementMutation } from "@hooks/AchievementQueryHooks"

let achievementClicksCount = 0;

export default function MenuVertical({ className = "" }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const { unlock } = useUnlockAchievementMutation();

    const buttonStyle = "w-[80%]!";

    const menuItems = [
        { id: 0, tooltip: t("Menu.Home"), icon: HouseIcon, address: "/" },
        { id: 1, tooltip: t("Menu.Lessons"), icon: BookIcon, address: "/MyLessons" },
        { id: 2, tooltip: t("Menu.Folders"), icon: FolderIcon, address: "/Folders" },
        { id: 3, tooltip: t("Menu.Achievements"), icon: MedalIcon, address: "/Achievement" },
        { id: 4, tooltip: t("Menu.Settings"), icon: SettingIcon, address: "/Settings" },
    ];

    const currentItem = menuItems.find(item => item.address.toLowerCase() === location.pathname.toLowerCase());
    const activeId = location.pathname.toLowerCase() === "/addlesson".toLowerCase() ? -1 : (currentItem?.id ?? 0);

    const handleMenuClick = (address: string) => {
        if (address === "/Achievement") {
            achievementClicksCount += 1;

            if (achievementClicksCount === 10) {
                unlock(AchievementCodeType.TrophyTapper);
            }
        }

        navigate(address);
    };

    return (
        <div className={`fixed left-0 top-0 bg-primary h-screen border-r-[0.1vw]
            shadow-default flex flex-col items-center w-[4vw] gap-y-[0vw] ${className}`}>
            <div className="flex items-center justify-center w-[100%] h-spacing-cap aspect-square">
                <LogoIcon className="select-none text-[30vh] w-[80%] h-auto text-text rotate-[5deg]" />
            </div>
            <div className="flex flex-col items-center w-full gap-y-[1.5vw]">
                <div className={`${activeId === -1 ? "max-h-0 opacity-0 -mb-[1.5vw]" : "w-[10vw] max-h-[10vw] opacity-100 mb-0"} 
                 w-full flex justify-center transition-[max-height,opacity,margin] duration-500`}>
                    <TooltipDefault position="right" text={t("Menu.AddLesson")}>
                        <AccentLightButton className={`text-[2vw] aspect-square rounded-[25%] font-light ${buttonStyle}`}
                            onClick={() => { navigate("/AddLesson"); }}>+</AccentLightButton>
                    </TooltipDefault>
                </div>
                <div className="w-[100%] flex flex-col items-center gap-y-[0.7vw]">
                    {menuItems.map((item) => (
                        <TooltipDefault key={item.id} text={item.tooltip} position="right">
                            <VerticalMenuButton
                                className={buttonStyle}
                                iconStyle="w-[48%]! h-[48%]!"
                                icon={item.icon}
                                isActive={activeId === item.id}
                                onClick={() => handleMenuClick(item.address)}
                            />
                        </TooltipDefault>
                    ))}
                </div>
            </div>
        </div>
    );
}