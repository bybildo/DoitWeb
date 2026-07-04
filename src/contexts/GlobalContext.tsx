import type { ShortUserInfoResponse } from "@api/dtos";
import type { ErrorItem } from "@app-types/ErrorItem";
import { useErrorBuilder } from "@hooks/useErrorBuilder";
import { createContext, useContext, useState} from "react";

export function GlobalProvider({ children }: any) {
    const {addError, removeError, allErrors} = useErrorBuilder();
    const [userShortInfo, setUserShortInfo] = useState<ShortUserInfoResponse | null>(null);
    const [isServerOffline, setIsServerOffline] = useState(false);

    return (
        <GlobalContext.Provider value={{allErrors, addError, removeError, userShortInfo, setUserShortInfo, isServerOffline, setIsServerOffline}}>
            {children}
        </GlobalContext.Provider>
    );
}

const GlobalContext = createContext<GlobalContextType | null>(null);

type GlobalContextType = {
    allErrors: ErrorItem[];
    addError: (message: string) => void;
    removeError: (id: string) => void;

    isServerOffline: boolean;
    setIsServerOffline: (v: boolean) => void;

    userShortInfo: ShortUserInfoResponse | null;
    setUserShortInfo: (v: ShortUserInfoResponse | null) => void;
};

export const useGlobalBuild = () => {
    const ctx = useContext(GlobalContext);

    if (!ctx) {
        throw new Error("useGlobalBuild must be used within GlobalProvider");
    }

    return ctx;
};