import { useTeachingMethodsBuild } from "@contexts/TeachingMethodsContext";
import { teachingRoutes } from "@utils/TeachingRoutesMapper";
import { Navigate, Route, Routes } from "react-router-dom";

export default function TeachingMethodsRouter() {
    const { } = useTeachingMethodsBuild();

    return (
        <Routes>
            {teachingRoutes.map((route) => <Route key={route.type} path={route.type} element={route.component} />)}
            <Route path="*" element={<Navigate to="../" replace relative="path" />} />
        </Routes>
    )
}