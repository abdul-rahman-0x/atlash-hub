"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";

function getSafeCallbackUrl(raw: string | null): string {
    if (!raw) return "/";
    const trimmed = raw.trim();

    if (
        !trimmed.startsWith("/") ||
        trimmed.startsWith("//") ||
        trimmed.startsWith("/\\")
    ) {
        return "/";
    }

    try {
        const parsed = new URL(trimmed, "https://atlash.local");
        if (parsed.origin !== "https://atlash.local") {
            return "/";
        }

        const safePath = `${parsed.pathname}${parsed.search}${parsed.hash}`;
        if (safePath === "/sign-in" || safePath.startsWith("/sign-in?")) {
            return "/";
        }

        return safePath;
    } catch {
        return "/";
    }
}

function ConfirmedFallback() {
    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-background">
            <Loader2 className="size-7 animate-spin text-foreground" />
        </div>
    );
}

function ConfirmedContent() {
    const searchParams = useSearchParams();
    const safeCallbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
    const [secondsLeft, setSecondsLeft] = useState(3);

    useEffect(() => {
        let channel: BroadcastChannel | null = null;
        try {
            channel = new BroadcastChannel("atlash_auth");
            channel.postMessage("verified");
            localStorage.setItem("atlash_auth_verified", Date.now().toString());
        } catch { }

        const countdownInterval = setInterval(() => {
            setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 1));
        }, 1000);

        const redirectTimer = setTimeout(() => {
            window.location.href = safeCallbackUrl;
        }, 3000);

        return () => {
            clearInterval(countdownInterval);
            clearTimeout(redirectTimer);
            channel?.close();
        };
    }, [safeCallbackUrl]);

    return (
        <main className="relative flex min-h-screen w-full items-center justify-center bg-background px-4 py-20 sm:px-6">
            <section className="w-full max-w-md rounded-none border-2 border-foreground bg-[#F7F7F2] p-8 text-center shadow-foreground shadow-nb-md sm:p-12">
                <div className="mx-auto flex size-14 items-center justify-center rounded-none border-2 border-foreground bg-[#D2ECDB] mb-6">
                    <CheckCircle2 className="size-7 text-[#0F201D]" />
                </div>

                <h1 className="text-2xl font-bold font-mono tracking-tight text-foreground sm:text-3xl mb-2">
                    Successfully Verified
                </h1>

                <p className="text-sm font-medium text-muted-foreground leading-relaxed mb-6">
                    Your session is active. Redirecting you to Atlash Hub in{" "}
                    {secondsLeft}s...
                </p>

                <div className="flex items-center justify-center gap-2 text-xs font-mono font-medium text-muted-foreground">
                    <Loader2 className="size-3.5 animate-spin text-foreground" />
                    <span>
                        {safeCallbackUrl === "/"
                            ? "Taking you to homepage"
                            : "Returning to your page"}
                    </span>
                </div>
            </section>
        </main>
    );
}

export default function ConfirmedPage() {
    return (
        <Suspense fallback={<ConfirmedFallback />}>
            <ConfirmedContent />
        </Suspense>
    );
}
