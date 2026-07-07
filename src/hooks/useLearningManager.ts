import type { TeachingMethodsType } from "@api/dtos";
import { useTeachingMethodsBuild } from "@contexts/TeachingMethodsContext";

export function useLearningManager(type: TeachingMethodsType) {
    const {} = useTeachingMethodsBuild();

    return {}
}