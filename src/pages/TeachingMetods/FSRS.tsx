import { useFSRSTeachingMethodsBuild } from "@contexts/FSRSTeachingMethodContext";
import { teachingRoutes } from "@utils/TeachingRoutesMapper";

export default function FSRS() {
   const { fsrsCardsResponse, currentIndex } = useFSRSTeachingMethodsBuild();
    
    const currentFsrsStep = fsrsCardsResponse?.[currentIndex];
    
    if (!currentFsrsStep) return (
        <div className="flex h-full w-full items-center justify-center">
            Loading...
        </div>
    );

    const route = teachingRoutes.find(r => r.type === currentFsrsStep.teachingMethod);

    if (!route) return (
        <div className="flex h-full w-full items-center justify-center text-red-500">
            Unknown teaching method: {currentFsrsStep.teachingMethod}
        </div>
    );

    return (
        <div className="relative h-full w-full">
            {route.component}
        </div>
    );
}