import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
    title: "Page Not Found — Atlash Hub",
    description: "The page you are looking for does not exist or has moved.",
};

export default function NotFound() {
    return (
        <main className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-[#FAF9F6] px-4 py-16 text-[#0F201D]">
            <div className="w-full max-w-md border-2 border-[#0F201D] bg-[#F7F7F2] p-8 sm:p-10 shadow-[6px_6px_0px_0px_#0F201D] text-center space-y-6">
                <p className="font-mono text-sm font-black tracking-[0.2em] uppercase text-[#0F201D]/60">
                    404
                </p>

                <div className="space-y-2.5">
                    <h1 className="font-mono text-2xl sm:text-3xl font-black tracking-tight text-[#0F201D]">
                        Page not found
                    </h1>
                    <p className="text-sm sm:text-base text-[#0F201D]/70 leading-relaxed">
                        We couldn&apos;t find that page. It may have moved, or the link might be broken.
                    </p>
                </div>

                <div className="pt-2">
                    <Link
                        href="/"
                        className="inline-flex items-center justify-center h-11 px-6 border-2 border-[#0F201D] bg-[#E97B77] font-mono text-xs font-bold uppercase tracking-wider text-[#0F201D] shadow-[3px_3px_0px_0px_#0F201D] hover:bg-[#ff8e8a] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_#0F201D] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all">
                        <ArrowLeft className="mr-2 size-4 stroke-[2.5]" aria-hidden="true" />
                        <span>Back to Home</span>
                    </Link>
                </div>
            </div>
        </main>
    );
}
