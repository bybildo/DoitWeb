import AddLessonCap from "@components/AddLessonCap";
import { AddLessonProvider, useAddLessonBuild } from "@contexts/AddLessonContext";

import {useNavigate, Outlet } from "react-router-dom";

export default function AddLessonCapLayout() {
    const navigate = useNavigate();
    const { SaveLesson } = useAddLessonBuild();

    return (
        <AddLessonProvider>
            <AddLessonCap className="h-cap! left-menu! z-50" onSave={() => {SaveLesson(); navigate(-1)}} OnBack={() => navigate(-1)}/>
            {/* <main className="pt-cap!"> */}
            <main>
                <Outlet />
            </main>
        </AddLessonProvider>
    )
}