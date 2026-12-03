"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const ROLL_SPEED_MS = 240;
const HOLD_TIME_MS = 180;

type RollPhase = "idle" | "showing-author" | "returning-brand";

export default function BrandRollTag() {
    const [phase, setPhase] = useState<RollPhase>("idle");
    const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

    const clearTimers = () => {
        timersRef.current.forEach(clearTimeout);
        timersRef.current = [];
    };

    const triggerRoll = () => {
        if (phase !== "idle") return;

        setPhase("showing-author");

        const t1 = setTimeout(() => {
            setPhase("returning-brand");
        }, ROLL_SPEED_MS + HOLD_TIME_MS);

        const t2 = setTimeout(() => {
            setPhase("idle");
        }, ROLL_SPEED_MS * 2 + HOLD_TIME_MS + 20);

        timersRef.current = [t1, t2];
    };

    useEffect(() => {
        return clearTimers;
    }, []);

    const transitionStyle = {
        transitionDuration: `${ROLL_SPEED_MS}ms`,
    };

    return (
        <p
            onMouseEnter={triggerRoll}
            className="flex flex-wrap items-center gap-x-1 text-xs font-medium text-[#0F201D]/55">
            <span>© 2026</span>

            <span className="relative inline-grid cursor-default select-none overflow-hidden align-bottom font-bold text-[#0F201D]/80">
                {/* 1. Initial "Atlash Hub." -> exits upward */}
                <span
                    style={transitionStyle}
                    className={cn(
                        "col-start-1 row-start-1 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        phase === "idle" && "translate-y-0 transition-none",
                        phase === "showing-author" &&
                        "-translate-y-full transition-transform",
                        phase === "returning-brand" &&
                        "-translate-y-full transition-none",
                    )}>
                    Atlash Hub.
                </span>

                {/* 2. "By Abdul." -> enters from bottom, then exits upward */}
                <span
                    aria-hidden="true"
                    style={transitionStyle}
                    className={cn(
                        "col-start-1 row-start-1 font-extrabold text-[#3D5F58] ease-[cubic-bezier(0.16,1,0.3,1)]",
                        phase === "idle" && "translate-y-full transition-none",
                        phase === "showing-author" &&
                        "translate-y-0 transition-transform",
                        phase === "returning-brand" &&
                        "-translate-y-full transition-transform",
                    )}>
                    By Abdul.
                </span>

                {/* 3. Fresh "Atlash Hub." -> enters from bottom to finish the one-way roll */}
                <span
                    aria-hidden="true"
                    style={transitionStyle}
                    className={cn(
                        "col-start-1 row-start-1 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        phase !== "returning-brand" &&
                        "translate-y-full transition-none",
                        phase === "returning-brand" &&
                        "translate-y-0 transition-transform",
                    )}>
                    Atlash Hub.
                </span>
            </span>

            {/* Glides left in lockstep while "By Abdul." is visible */}
            <span
                style={transitionStyle}
                className={cn(
                    "inline-block transition-transform ease-[cubic-bezier(0.16,1,0.3,1)]",
                    phase === "showing-author"
                        ? "-translate-x-[13px]"
                        : "translate-x-0",
                )}>
                All rights reserved.
            </span>
        </p>
    );
}
