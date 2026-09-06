import { useTranslation } from "react-i18next";

import BellIcon from "./icons/bell";
import TextInputDefault from "./ui/TextInputDefault";
import FireSeries from "./ui/FireSeries";
import SearchIcon from "./icons/search";
import ArrowShortIcon from "./icons/arrowShort";
import { useGlobalBuild } from "@contexts/GlobalContext";
import { useQueryClient } from "@tanstack/react-query";
import { loginAsync } from "@api/authApi";
import { GoogleLogin } from "@react-oauth/google";
import type { GoogleTokenRequest } from "@api/dtos";
import { useState } from "react";
import UserMenu from "./UserMenu";
import { useNavigate } from "react-router-dom";

type Props = {
    className?: string
    headerOffset?: number
};

export default function SiteCap({ className = "", headerOffset = 0 }: Props) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const {userShortInfo, isServerOffline } = useGlobalBuild();
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    const queryClient = useQueryClient();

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
        navigate('/profile/' + userShortInfo?.id);
    };

    return (
        <div className={`bg-backround fixed top-0 right-0 h-[3.4vw]
        flex items-center justify-between ${className}`} style={{transform: `translateY(-${headerOffset}px)`}}>
            <TextInputDefault icon={SearchIcon} className="ml-[2vw] w-[30vw] h-[60%] text-[1.1vw]" placeholder={t('Cap.TextInput')} />
            {!userShortInfo ?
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
                    <FireSeries className="hover:border-white/20 transition-colors duration-200" />
                    <BellIcon className="h-[45%] w-[1.5vw] text-text/55 hover:text-text/70 transition-colors duration-200" isActive={true} />
                    <div className="flex flex-row items-center gap-[0.5vw] cursor-pointer" onClick={() => setIsUserMenuOpen(true)}>
                        <div className="w-[2.2vw] aspect-square bg-blue-950 overflow-hidden rounded-[20%]">
                            {userShortInfo?.pictureUrl && (
                                <img src={userShortInfo?.pictureUrl} alt="Avatar" className="w-full h-full object-cover" />
                            )}
                        </div>
                        <p className="text-default text-[0.9vw] -mt-[0.1vh] select-none text-text/95">{userShortInfo?.name}</p>
                        <ArrowShortIcon className={`w-[0.6vw]  h-auto text-text transition-transform duration-200 ${isUserMenuOpen ? "rotate-180" : ""}`} />
                        {isUserMenuOpen && <UserMenu onClose={() => setIsUserMenuOpen(false)} onProfileClick={handleProfileClick} />}
                    </div>
                </div>
            }
        </div>
    )
}

