import { GoogleOAuthProvider } from '@react-oauth/google';
import { useAuthCheck } from '@hooks/useAuthCheck';
import { BrowserRouter } from 'react-router-dom';
import { GOOGLE_CLIENT_ID } from '@constants/url';
import FullScreenLoadingAnimation from '@components/ui/FullScreenLoadingAnimation';
import AppRouter from '@routes/AppRouter';
import ScrollToTop from '@components/ScrollToTop';

function App() {
    const { isAuthorized, isChecking, isServerDown, setAuthorized } = useAuthCheck();

    if (isChecking) {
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
