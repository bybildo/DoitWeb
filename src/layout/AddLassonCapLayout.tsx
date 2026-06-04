import AddLessonCap from "@components/AddLessonCap";

import {useNavigate, Outlet } from "react-router-dom";

export default function AddLessonCapLayout() {
    const navigate = useNavigate();

    return (
        <div>
            <AddLessonCap className="h-cap! left-menu! z-50" OnBack={() => navigate(-1)}/>
            {/* <main className="pt-cap!"> */}
            <main>
                <Outlet />
            </main>
        </div>
    )
}