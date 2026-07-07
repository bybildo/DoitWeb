import { useCardsShortListLoader } from "@hooks/CardsQueryHooks";
import { createContext, useContext} from "react";
import { useParams } from "react-router-dom";

export function TeachingMethodsProvider({ children }: any) {
    const {id} = useParams();

    const {data} = useCardsShortListLoader(id!);

    console.log(id);

    return (
        <TeachingMethodsContext.Provider value={{}}>
            {children}
        </TeachingMethodsContext.Provider>
    );
}

const TeachingMethodsContext = createContext<TeachingMethodsContextType | null>(null);

type TeachingMethodsContextType = {
   
};

export const useTeachingMethodsBuild = () => {
    const ctx = useContext(TeachingMethodsContext);

    if (!ctx) {
        throw new Error("useTeachingMethodsBuild must be used within TeachingMethodsProvider");
    }

    return ctx;
};