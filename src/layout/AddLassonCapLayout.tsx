import AddLessonCap from "@components/AddLessonCap";
import ErrorDisplay from "@components/ErrorDisplay";
import { AddLessonProvider, useAddLessonBuild } from "@contexts/AddLessonContext";
import { getAddLessonError } from "@utils/errorHelper";

import { useNavigate, Outlet } from "react-router-dom";

export default function AddLessonCapLayout() {
    return (
        <AddLessonProvider>
            <LayoutContent />
        </AddLessonProvider>
    )
}

function LayoutContent() {
    const navigate = useNavigate();
    const { saveLesson, allErrors, removeError} = useAddLessonBuild();

    const onSave = async () => {
        const result = await saveLesson();
        if (result) navigate(-1);
    }

    return (
        <>
            <AddLessonCap className="h-cap! left-menu! z-50" onSave={onSave} OnBack={() => navigate(-1)} />
            <ErrorDisplay className="z-100" errors={allErrors} translateFunc={getAddLessonError} removeError={removeError} />
            {/* <main className="pt-cap!"> */}
            <main>
                <Outlet />
            </main>
        </>
    );
}
