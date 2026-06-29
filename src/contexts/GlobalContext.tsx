import type { ErrorItem } from "@app-types/errorItem";
import { useErrorBuilder } from "@hooks/useErrorBuilder";
import { createContext, useContext} from "react";

export function GlobalProvider({ children }: any) {
    const {addError, removeError, allErrors} = useErrorBuilder();


    return (
        <GlobalContext.Provider value={{allErrors, addError, removeError}}>
            {children}
        </GlobalContext.Provider>
    );
}

const GlobalContext = createContext<GlobalContextType | null>(null);

type GlobalContextType = {
    allErrors: ErrorItem[];
    addError: (message: string) => void;
    removeError: (id: string) => void;
};

export const useGlobalBuild = () => {
    const ctx = useContext(GlobalContext);

    if (!ctx) {
        throw new Error("useGlobalBuild must be used within GlobalProvider");
    }

    return ctx;
};