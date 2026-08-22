import type { InformationOutput } from "@app-types/types";
import { v4 as uuid } from "uuid";
import { useCallback, useState } from "react";

export function useErrorBuilder() {
    const [allErrors, setAllErrors] = useState<InformationOutput[]>([]);

    const addError = useCallback((message: string ) => {
        setAllErrors(prev => [...prev, { id: uuid(), message }]);
    }, []);

    const removeError = useCallback((id: string) => {
        setAllErrors(prev => prev.filter(error => error.id !== id));
    }, []);

    return { allErrors, addError, removeError };
}


export function useSuccessBuilder() {
    const [allSuccesses, setAllSuccesses] = useState<InformationOutput[]>([]);

    const addSuccess = useCallback((message: string) => {
        setAllSuccesses(prev => [...prev, { id: uuid(), message }]);
    }, []);

    const removeSuccess = useCallback((id: string) => {
        setAllSuccesses(prev =>
            prev.filter(success => success.id !== id)
        );
    }, []);

    return { allSuccesses, addSuccess, removeSuccess };
}

export default useErrorBuilder;