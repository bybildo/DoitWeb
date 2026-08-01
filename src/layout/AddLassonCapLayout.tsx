import AddLessonCap from "@components/AddLessonCap";
import { AddLessonProvider} from "@contexts/AddLessonContext";
import { Outlet } from "react-router-dom";

export default function AddLessonCapLayout() {
    return (
        <AddLessonProvider>
            <LayoutContent />
        </AddLessonProvider>
    )
}

function LayoutContent() {
    return (
        <>
            <AddLessonCap className="h-cap! left-menu! z-50" />
            {/* <main className="pt-cap!"> */}
            <main>
                <Outlet />
            </main>
        </>
    );
}
