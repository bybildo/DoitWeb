import BellIcon from "./icons/bell";
import Streak from "./Streack";
import ArrowShortIcon from "./icons/arrowShort";
import { useGlobalBuild } from "@contexts/GlobalContext";
import { useQueryClient } from "@tanstack/react-query";
import { loginAsync } from "@api/authApi";
import { GoogleLogin } from "@react-oauth/google";
import type { GoogleTokenRequest } from "@api/dtos";
import { useEffect, useRef, useState } from "react";
import UserMenu from "./UserMenu";
import NotificationMenu from "./NotificationMenu";
import { useNavigate } from "react-router-dom";
import SearchBox from "./SearchBox";
import BoltIcon from "./icons/bolt";

type Props = {
    className?: string
    headerOffset?: number
};

export default function SiteCap({ className = "", headerOffset = 0 }: Props) {
    const navigate = useNavigate();
    const { userEntryInfo, isServerOffline } = useGlobalBuild();
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const bellRef = useRef<HTMLDivElement>(null);

    const queryClient = useQueryClient();
    const unreadCount = userEntryInfo?.messageCount ?? 0;

    useEffect(() => {
        if (unreadCount > 0) {
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
        }
    }, [unreadCount, queryClient]);

    const handleLoginSuccess = async (credentialResponse: any) => {
        const token = credentialResponse.credential;
        if (!token) return;

        try {
            const status = await loginAsync({ googleToken: token } as GoogleTokenRequest);

            if (status === 200) {
                queryClient.invalidateQueries({ queryKey: ['users', 'me'] });
            }
        } catch (error) {
            console.error("Помилка авторизації:", error);
        }
    };

    const handleProfileClick = () => {
        navigate('/profile/');
    };

    return (
        <div className={`bg-backround fixed top-0 right-0 h-[3.4vw] flex items-center justify-between ${className}`} style={{ transform: `translateY(-${headerOffset}px)` }}>
            <SearchBox className="ml-[2vw] w-[30vw] h-[60%]" />
            {!userEntryInfo ?
                !isServerOffline &&
                <div className="scale-90 origin-right mr-[1vw]">
                    <GoogleLogin
                        onSuccess={handleLoginSuccess}
                        onError={() => console.log('Login Failed')}
                        theme="outline"
                        useOneTap
                        shape="pill"
                    />
                </div>
                :
                <div className="h-[100%] flex items-center flex-row gap-[1.2vw] pr-[1vw]">
                    {userEntryInfo?.maxEnergy != null && userEntryInfo?.currentEnergy != null && (() => {
                        const remaining = userEntryInfo.maxEnergy - userEntryInfo.currentEnergy;
                        const max = userEntryInfo.maxEnergy;
                        const ratio = max > 0 ? remaining / max : 0;
                        const isEmpty = remaining === 0;
                        const isLow = ratio <= 0.25 && !isEmpty;

                        return (
                            <div
                                title={`${remaining}/${max}`}
                                className={`flex items-center gap-[0.35vw] px-[0.65vw] py-[0.28vw] rounded-full border transition-colors duration-200 select-none
                                ${isEmpty ? "bg-error/10 border-error/25 text-error"
                                        : isLow
                                            ? "bg-amber-500/10 border-amber-500/25 text-amber-600"
                                            : "bg-accent/8 border-accent/15 text-accent"}`}
                            >
                                <BoltIcon className="w-[0.95vw] h-[0.95vw] shrink-0" />
                                <span className="text-[0.85vw] font-semibold leading-none tabular-nums">
                                    {remaining}
                                    <span className="opacity-50 font-normal">/{max}</span>
                                </span>
                            </div>
                        );
                    })()}
                    {(userEntryInfo?.streak ?? 0) > 0 &&
                        <Streak className="hover:border-white/20 transition-colors duration-200" streak={userEntryInfo?.streak!} />}
                    <div className="relative h-[45%] flex items-center">
                        <div
                            ref={bellRef}
                            onClick={() => {
                                setIsUserMenuOpen(false);
                                setIsNotificationsOpen((prev) => !prev);
                            }}
                            className="h-full flex items-center cursor-pointer"
                        >
                            <BellIcon className="h-full w-[1.5vw] text-text/55 hover:text-text/70 transition-colors duration-200" isActive={unreadCount > 0} />
                        </div>
                        {isNotificationsOpen && (
                            <NotificationMenu
                                triggerRef={bellRef}
                                onClose={() => setIsNotificationsOpen(false)}
                            />
                        )}
                    </div>
                    <div
                        className="flex flex-row items-center gap-[0.5vw] cursor-pointer"
                        onClick={() => {
                            setIsNotificationsOpen(false);
                            setIsUserMenuOpen(true);
                        }}
                    >
                        <div className="w-[2.2vw] aspect-square bg-blue-950 overflow-hidden rounded-[20%]">
                            {userEntryInfo?.pictureUrl && (
                                <img src={userEntryInfo?.pictureUrl} alt="Avatar" className="w-full h-full object-cover" />
                            )}
                        </div>
                        <p className="text-default text-[0.9vw] -mt-[0.1vh] select-none text-text/95">{userEntryInfo?.name}</p>
                        <ArrowShortIcon className={`w-[0.6vw]  h-auto text-text transition-transform duration-200 ${isUserMenuOpen ? "rotate-180" : ""}`} />
                        {isUserMenuOpen && <UserMenu onClose={() => setIsUserMenuOpen(false)} onProfileClick={handleProfileClick} />}
                    </div>
                </div>
            }
        </div>
    )
}