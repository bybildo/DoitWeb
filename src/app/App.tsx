import { GoogleOAuthProvider } from '@react-oauth/google';
import { useAuthCheck } from '@hooks/AuthQueryHooks';
import { BrowserRouter } from 'react-router-dom';
import { GOOGLE_CLIENT_ID } from '@constants/url';
import FullScreenLoadingAnimation from '@components/ui/FullScreenLoadingAnimation';
import AppRouter from '@routes/AppRouter';
import ScrollToTop from '@components/ScrollToTop';
import { useGlobalBuild } from '@contexts/GlobalContext';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { DateFormatter } from '@utils/DateFormatter';

function App() {
    const { i18n } = useTranslation();
    const { data: shortUserInfo, isLoading, isSuccess, isError, error } = useAuthCheck();

    const { setUserEntryInfo: setUserShortInfo, setIsServerOffline, addError } = useGlobalBuild();

    useEffect(() => {
        if (isSuccess && shortUserInfo)
            setUserShortInfo(shortUserInfo);
        else
            setUserShortInfo(null);
    }, [isSuccess, shortUserInfo, setUserShortInfo]);

    useEffect(() => {
        if (isError && error?.message === "SERVER_OFFLINE") {
            addError("Global.Errors.ServerOffline");
            setIsServerOffline(true);
        }
    }, [isError, error]);

    useEffect(() => {
        DateFormatter.setLocale(i18n.language);
    }, [i18n.language]);

    if (isLoading) {
        return <FullScreenLoadingAnimation />;
    }

    return (
        //  {isAuthorized && !isChecking && ()} завантаження користувача
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <BrowserRouter>
                <ScrollToTop />
                <AppRouter />
            </BrowserRouter>
        </GoogleOAuthProvider>
    )
}

export default App
