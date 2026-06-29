import ErrorDisplay from "@components/ErrorDisplay";
import { GlobalProvider, useGlobalBuild } from "@contexts/GlobalContext";
import { getAddLessonError } from "@utils/errorHelper";

import { Outlet } from "react-router-dom";

export default function GlobalLayout() {
    return (
        <GlobalProvider>
            <LayoutContent />
        </GlobalProvider>
    )
}

function LayoutContent() {
    const {allErrors, removeError} = useGlobalBuild();

    return (
        <>
            <ErrorDisplay className="z-100" errors={allErrors} translateFunc={getAddLessonError} removeError={removeError} />
            <main>
                <Outlet />
            </main>
        </>
    );
}
