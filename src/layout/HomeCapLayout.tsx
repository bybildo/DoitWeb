import SiteCap from "@components/SiteCap";
import { useGlobalBuild } from "@contexts/GlobalContext";
import { useInvalidateAuth } from "@hooks/AuthQueryHooks";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { Outlet } from "react-router-dom";

export default function HomeCapLayout() {
    const queryClient = useQueryClient();
    const { userEntryInfo, isEnergyUpdate, setIsEnergyUpdate } = useGlobalBuild();

    useEffect(() => {
        if (userEntryInfo == null || userEntryInfo.currentEnergy == null || !isEnergyUpdate) return;

        setIsEnergyUpdate(false);
        useInvalidateAuth();
    }, [isEnergyUpdate, setIsEnergyUpdate, queryClient]);

    const [headerOffset, setHeaderOffset] = useState(0);

    useEffect(() => {
        let lastScrollY = window.scrollY;

        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            const delta = currentScrollY - lastScrollY;

            setHeaderOffset(prev => {
                const next = prev + delta;

                return Math.max(0, Math.min(next, 100));
            });

            lastScrollY = currentScrollY;
        };

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    return (
        <div>
            <SiteCap className="h-cap! left-menu! z-50 bg-primary" headerOffset={headerOffset} />
            <main className="pt-cap!">
                <Outlet />
            </main>
        </div>
    )
}