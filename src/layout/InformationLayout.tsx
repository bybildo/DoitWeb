import ErrorDisplay from "@components/ErrorDisplay";
import SuccessDisplay from "@components/SuccessDisplay";
import {useGlobalBuild } from "@contexts/GlobalContext";
import { getAddLessonError } from "@utils/errorHelper";

import { Outlet } from "react-router-dom";

export default function InformationLayout() {
    const { allErrors, removeError, allSuccesses, removeSuccess } = useGlobalBuild();

    return(
        <>
        <ErrorDisplay className="z-1000" errors={allErrors} translateFunc={getAddLessonError} removeError={removeError} />
        <SuccessDisplay className="z-1000" successes={allSuccesses} translateFunc={getAddLessonError} removeSuccess={removeSuccess} />
        <main>
            <Outlet />
        </main>
    </>);
}
