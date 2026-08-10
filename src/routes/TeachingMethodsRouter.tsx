import { TeachingMethodsType } from "@api/dtos";
import { useTeachingMethodsBuild } from "@contexts/TeachingMethodsContext";
import ChooseWord from "@pages/TeachingMetods/ChooseWord";
import FlashCardsPage from "@pages/TeachingMetods/FlashCardsPage";
import MatchPairs from "@pages/TeachingMetods/MatchPairs";
import MemoryGame from "@pages/TeachingMetods/MemoryGame";
import TrueOrFalse from "@pages/TeachingMetods/TrueOrFalse";
import WritingWord from "@pages/TeachingMetods/WritingWord";
import { Navigate, Route, Routes } from "react-router-dom";

export default function TeachingMethodsRouter() {
    const { } = useTeachingMethodsBuild();

    const teachingRoutes = [
        { type: TeachingMethodsType.FlashCards, component: <FlashCardsPage /> },
        { type: TeachingMethodsType.Choosing, component: <ChooseWord type="default" />},
        { type: TeachingMethodsType.Writing, component: <WritingWord type="default" />},
        { type: TeachingMethodsType.AuditionChoosing, component: <ChooseWord type="audition" />},
        { type: TeachingMethodsType.AuditionWriting, component: <WritingWord type="audition" />},
        { type: TeachingMethodsType.Matching, component: <MatchPairs />},
        { type: TeachingMethodsType.TrueOrFalse, component: <TrueOrFalse />},
        { type: TeachingMethodsType.Memory, component: <MemoryGame />}
    ];

    return (
        <Routes>
            {teachingRoutes.map((route) => <Route key={route.type} path={route.type} element={route.component} />)}
            <Route path="*" element={<Navigate to="../" replace relative="path" />} />
        </Routes>
    )
}