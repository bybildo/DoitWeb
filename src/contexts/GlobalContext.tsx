import type { EntryUserInfoResponse } from "@api/dtos";
import type { AchievementOutput, InformationOutput, UnlockedAchievementPayload } from "@app-types/types";
import { useErrorBuilder, useSuccessBuilder } from "@hooks/InformationOutput";
import { useAchievementBuilder } from "@hooks/useAchievementBuilder";
import { createContext, useContext, useState } from "react";

export function GlobalProvider({ children }: any) {
    const { addError, removeError, allErrors } = useErrorBuilder();
    const { addAchievements, removeAchievement, allAchievements } = useAchievementBuilder();
    const { addSuccess, removeSuccess, allSuccesses } = useSuccessBuilder();
    const [userEntryInfo, setUserEntryInfo] = useState<EntryUserInfoResponse | null>(null);
    const [isServerOffline, setIsServerOffline] = useState(false);
    const [isEnergyUpdate, setIsEnergyUpdate] = useState(false);

    return (
        <GlobalContext.Provider value={{ allErrors, addError, removeError, allSuccesses, addSuccess, removeSuccess, userEntryInfo,
         setUserEntryInfo, isServerOffline, setIsServerOffline, isEnergyUpdate, setIsEnergyUpdate, allAchievements, addAchievements, removeAchievement }}>
            {children}
        </GlobalContext.Provider>
    );
}

const GlobalContext = createContext<GlobalContextType | null>(null);

type GlobalContextType = {
    allErrors: InformationOutput[];
    addError: (message: string) => void;
    removeError: (id: string) => void;

    allSuccesses: InformationOutput[];
    addSuccess: (message: string) => void;
    removeSuccess: (id: string) => void;

    isServerOffline: boolean;
    setIsServerOffline: (v: boolean) => void;

    isEnergyUpdate: boolean;
    setIsEnergyUpdate: (v: boolean) => void;

    userEntryInfo: EntryUserInfoResponse | null;
    setUserEntryInfo: (v: EntryUserInfoResponse | null) => void;

    allAchievements: AchievementOutput[];
    addAchievements: (items: UnlockedAchievementPayload[]) => void;
    removeAchievement: (id: string) => void;
};

export const useGlobalBuild = () => {
    const ctx = useContext(GlobalContext);

    if (!ctx) {
        throw new Error("useGlobalBuild must be used within GlobalProvider");
    }

    return ctx;
};