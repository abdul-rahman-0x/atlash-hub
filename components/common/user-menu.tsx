"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut, Loader2, Layers } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type UserMenuProps = {
    name: string;
    image?: string | null;
    isAdmin: boolean;
};

export default function UserMenu({ name, image, isAdmin }: UserMenuProps) {
    const [isSigningOut, setIsSigningOut] = useState(false);

    async function handleLogout(e: Event) {
        e.preventDefault();
        if (isSigningOut) return;
        setIsSigningOut(true);

        try {
            await Promise.race([
                authClient.signOut(),
                new Promise((resolve) => setTimeout(resolve, 2000)),
            ]);
        } catch (error) {
            console.error("Sign out error:", error);
        } finally {
            window.location.assign("/");
        }
    }

    const initial = name.charAt(0).toUpperCase();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label="Open user menu"
                    className="group flex items-center gap-2.5 outline-none transition-opacity duration-150 hover:opacity-85 cursor-pointer">
                    {image ? (
                        <Image
                            src={image}
                            alt={name}
                            width={32}
                            height={32}
                            className="size-8 rounded-full object-cover ring-1 ring-[#F7F7F2]/30"
                        />
                    ) : (
                        <div
                            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#FFE08A] font-mono text-xs font-black text-[#0F201D] ring-1 ring-[#F7F7F2]/30"
                            aria-hidden="true">
                            {initial}
                        </div>
                    )}

                    <span className="hidden max-w-28 truncate font-mono text-xs font-medium text-[#F7F7F2] sm:block">
                        {name}
                    </span>

                    <ChevronDown
                        className="size-3 text-[#F7F7F2]/70 transition-transform duration-200 group-data-[state=open]:rotate-180"
                        strokeWidth={2}
                        aria-hidden="true"
                    />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-52 rounded-none border border-[#0F201D]/15 bg-[#F7F7F2] p-1.5 text-[#0F201D] shadow-lg text-left">
                <div className="px-2 py-1.5 border-b border-[#0F201D]/10">
                    <p className="font-mono text-xs font-bold truncate text-[#0F201D]">
                        {name}
                    </p>
                    {isAdmin && (
                        <span className="inline-block mt-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#0F201D]/60">
                            Administrator
                        </span>
                    )}
                </div>

                {/* Creator Dashboard Link */}
                <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-none px-2 py-1.5 font-mono text-xs font-semibold text-[#0F201D] hover:bg-[#0F201D]/8 focus:bg-[#0F201D]/8 my-0.5 transition-colors">
                    <Link href="/dashboard" className="flex items-center gap-2 w-full">
                        <Layers className="size-3.5 text-[#0F201D]/70" strokeWidth={2} />
                        <span>Creator Dashboard</span>
                    </Link>
                </DropdownMenuItem>

                {/* Admin Panel Link */}
                {isAdmin && (
                    <>
                        <DropdownMenuItem
                            asChild
                            className="cursor-pointer rounded-none px-2 py-1.5 font-mono text-xs font-semibold text-[#0F201D] hover:bg-[#0F201D]/8 focus:bg-[#0F201D]/8 my-0.5 transition-colors">
                            <Link href="/admin" className="flex items-center gap-2 w-full">
                                <LayoutDashboard className="size-3.5 text-[#0F201D]/70" strokeWidth={2} />
                                <span>Admin Panel</span>
                            </Link>
                        </DropdownMenuItem>

                        <DropdownMenuSeparator className="my-1 bg-[#0F201D]/10" />
                    </>
                )}

                {!isAdmin && <DropdownMenuSeparator className="my-1 bg-[#0F201D]/10" />}

                <DropdownMenuItem
                    onSelect={(e) => handleLogout(e)}
                    disabled={isSigningOut}
                    className="cursor-pointer rounded-none px-2 py-1.5 font-mono text-xs font-semibold text-[#C93B2B] hover:bg-[#0F201D]/8 focus:bg-[#0F201D]/8 hover:text-[#C93B2B] focus:text-[#C93B2B] flex items-center gap-2 transition-colors">
                    {isSigningOut ? (
                        <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                        <LogOut className="size-3.5 stroke-[2]" />
                    )}
                    <span>{isSigningOut ? "Signing out..." : "Sign Out"}</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
