import { TeachingMethodsType } from "@api/dtos";
import ChooseWord from "@pages/TeachingMetods/ChooseWord";
import FlashCardsPage from "@pages/TeachingMetods/FlashCardsPage";
import MatchPairs from "@pages/TeachingMetods/MatchPairs";
import MemoryGame from "@pages/TeachingMetods/MemoryGame";
import TrueOrFalse from "@pages/TeachingMetods/TrueOrFalse";
import RestoreOrder from "@pages/TeachingMetods/RestoreOrder";
import WritingWord from "@pages/TeachingMetods/WritingWord";
import CompleteSentence from "@pages/TeachingMetods/CompleteSentence";

export const teachingRoutes = [
    { type: TeachingMethodsType.FlashCards, component: <FlashCardsPage /> },
    { type: TeachingMethodsType.Choosing, component: <ChooseWord type="default" /> },
    { type: TeachingMethodsType.Writing, component: <WritingWord type="default" /> },
    { type: TeachingMethodsType.AuditionChoosing, component: <ChooseWord type="audition" /> },
    { type: TeachingMethodsType.AuditionWriting, component: <WritingWord type="audition" /> },
    { type: TeachingMethodsType.Matching, component: <MatchPairs /> },
    { type: TeachingMethodsType.TrueOrFalse, component: <TrueOrFalse /> },
    { type: TeachingMethodsType.Memory, component: <MemoryGame /> },
    { type: TeachingMethodsType.RestoreOrder, component: <RestoreOrder /> },
    { type: TeachingMethodsType.CompleteSentence, component: <CompleteSentence /> },
];