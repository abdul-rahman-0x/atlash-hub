"use client";

import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VisitWebsiteButtonProps {
    productId: number;
    websiteUrl: string;
}

export default function VisitWebsiteButton({
    productId,
    websiteUrl,
}: VisitWebsiteButtonProps) {
    const handleVisitClick = () => {
        try {
            const storageKey = `atlash_visited_${productId}`;
            if (
                typeof window !== "undefined" &&
                window.sessionStorage.getItem(storageKey)
            ) {
                return;
            }
            window.sessionStorage.setItem(storageKey, "1");

            const payload = JSON.stringify({ productId });

            if (
                typeof navigator !== "undefined" &&
                typeof navigator.sendBeacon === "function"
            ) {
                const blob = new Blob([payload], { type: "application/json" });
                navigator.sendBeacon("/api/products/track-visit", blob);
                return;
            }

            void fetch("/api/products/track-visit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: payload,
                keepalive: true,
            });
        } catch {
            // Never block outbound navigation if storage/beacon fails
        }
    };

    return (
        <Button
            asChild
            size="lg"
            className="w-full bg-[#E27C72] text-black font-black border-2 border-[#0F201D] hover:bg-[#d46f65] rounded-xl py-6 shadow-[3px_3px_0px_0px_#0F201D] transition-all active:translate-x-px active:translate-y-px active:shadow-[2px_2px_0px_0px_#0F201D] cursor-pointer text-sm">
            <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleVisitClick}
                className="inline-flex items-center justify-center gap-1.5">
                Visit Website
                <ArrowUpRight className="w-4 h-4" />
            </a>
        </Button>
    );
}
