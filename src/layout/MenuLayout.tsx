import MenuVertical from "@components/MenuVertical";

import { Outlet } from "react-router-dom";

export default function MenuLayout() {
    return (
        <div>
            <MenuVertical className="w-menu! z-51"/>
            <main className="ml-menu!" >
                <Outlet />
            </main>
        </div>
    )
}