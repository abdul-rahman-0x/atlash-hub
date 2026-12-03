"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
    { href: "/explore", label: "Explore" },
    { href: "/submit", label: "Submit" },
    { href: "/support", label: "Support" },
] as const;

export default function HeaderNav() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    // Synchronize state during render without cascading useEffect renders
    const [prevPathname, setPrevPathname] = useState(pathname);
    if (pathname !== prevPathname) {
        setPrevPathname(pathname);
        setMobileOpen(false);
    }

    return (
        <>
            {/* Desktop Center Links */}
            <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex">
                {NAV_LINKS.map(({ href, label }) => {
                    const isActive = pathname === href || pathname.startsWith(`${href}/`);

                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                "font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-150",
                                isActive
                                    ? "text-[#F7F7F2] underline underline-offset-8 decoration-2 decoration-[#E97B77]"
                                    : "text-[#F7F7F2]/75 hover:text-[#F7F7F2] hover:underline underline-offset-8 decoration-white/40",
                            )}>
                            {label}
                        </Link>
                    );
                })}
            </div>

            {/* Mobile Hamburger Trigger */}
            <div className="flex md:hidden items-center ml-auto mr-2">
                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={mobileOpen}
                    className="flex items-center justify-center size-9 rounded-none border border-white/20 bg-white/10 text-[#F7F7F2] hover:bg-white/15 active:scale-95 transition-all cursor-pointer">
                    {mobileOpen ? <X className="size-4 stroke-[2]" /> : <Menu className="size-4 stroke-[2]" />}
                </button>
            </div>

            {/* Mobile Menu Panel */}
            {mobileOpen && (
                <>
                    {/* Dimmed Backdrop */}
                    <div
                        className="fixed inset-0 top-20 z-40 bg-black/40 backdrop-blur-xs md:hidden"
                        onClick={() => setMobileOpen(false)}
                        aria-hidden="true"
                    />

                    {/* Unified Mobile Drawer (Sits directly beneath h-20 header) */}
                    <div className="fixed top-20 left-0 right-0 z-50 border-b-2 border-[#10201D] bg-[#3d5f58] shadow-2xl md:hidden animate-in slide-in-from-top-2 duration-150 text-left">
                        <nav className="mx-auto max-w-5xl px-6 py-2 flex flex-col">
                            {NAV_LINKS.map(({ href, label }) => {
                                const isActive = pathname === href || pathname.startsWith(`${href}/`);

                                return (
                                    <Link
                                        key={href}
                                        href={href}
                                        onClick={() => setMobileOpen(false)}
                                        className={cn(
                                            "flex items-center justify-between py-3.5 font-mono text-xs font-bold uppercase tracking-wider border-b border-white/10 last:border-b-0 transition-colors",
                                            isActive
                                                ? "text-[#E97B77]"
                                                : "text-[#F7F7F2]/80 hover:text-[#F7F7F2]",
                                        )}>
                                        <span>{label}</span>
                                        {isActive ? (
                                            <span className="size-1.5 rounded-full bg-[#E97B77]" />
                                        ) : (
                                            <ArrowRight className="size-3.5 opacity-40" />
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                </>
            )}
        </>
    );
}
