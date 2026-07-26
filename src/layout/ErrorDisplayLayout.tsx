import ErrorDisplay from "@components/ErrorDisplay";
import {useGlobalBuild } from "@contexts/GlobalContext";
import { getAddLessonError } from "@utils/ErrorHelper";

import { Outlet } from "react-router-dom";

export default function ErrorDisplayLayout() {
    const { allErrors, removeError } = useGlobalBuild();

    return(
        <>
        <ErrorDisplay className="z-1000" errors={allErrors} translateFunc={getAddLessonError} removeError={removeError} />
        <main>
            <Outlet />
        </main>
    </>);
}
