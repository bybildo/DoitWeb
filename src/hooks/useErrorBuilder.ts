import type { ErrorItem } from "@app-types/ErrorItem";
import { v4 as uuid } from "uuid";
import { useCallback, useState } from "react";

export function useErrorBuilder() {
    const [allErrors, setAllErrors] = useState<ErrorItem[]>([]);

    const addError = useCallback((message: string ) => {
        setAllErrors(prev => [...prev, { id: uuid(), message }]);
    }, []);

    const removeError = useCallback((id: string) => {
        setAllErrors(prev => prev.filter(error => error.id !== id));
    }, []);

    return { allErrors, addError, removeError };
}