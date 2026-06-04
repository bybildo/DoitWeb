import SiteCap from "@components/SiteCap";

import { Outlet } from "react-router-dom";

export default function HomeCapLayout() {
    return (
        <div>
            <SiteCap className="h-cap! left-menu! z-50"/>
            <main className="pt-cap!">
                <Outlet />
            </main>
        </div>
    )
}