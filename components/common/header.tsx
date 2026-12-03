import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";

import logoIcon from "@/app/icon.svg";
import { Button } from "../ui/button";
import UserMenu from "./user-menu";
import HeaderNav from "./header-nav";
import { getCurrentSession } from "@/lib/auth-session";
import { isAdmin } from "@/lib/admin/admin-config";

export default function Header() {
    return (
        <header className="sticky top-0 left-0 right-0 z-50 flex h-20 w-full items-center border-b-2 border-[#10201D] bg-[#3d5f58] text-[#F7F7F2]">
            <nav
                aria-label="Main navigation"
                className="relative mx-auto flex h-full w-full max-w-5xl items-center justify-between px-4 sm:px-6 md:px-8">

                {/* Brand Logo & Name */}
                <Link
                    href="/"
                    aria-label="Atlash home"
                    className="group flex shrink-0 items-center gap-2.5 outline-none transition-transform duration-150 active:scale-95">
                    <Image
                        src={logoIcon}
                        alt="Atlash Logo"
                        width={24}
                        height={24}
                        className="h-6 w-auto invert transition-transform duration-200 group-hover:-rotate-6 sm:h-[22px]"
                        priority
                    />
                    <span className="hidden text-xl font-black uppercase leading-none tracking-[-0.03em] text-[#F7F7F2] transition-colors duration-150 group-hover:text-white sm:inline">
                        Atlash
                    </span>
                </Link>

                {/* Navigation (Desktop center links + Mobile trigger/drawer) */}
                <HeaderNav />

                {/* Right Controls: Authenticated Area / Sign In */}
                <div className="z-10 shrink-0 flex items-center">
                    <Suspense fallback={<AuthAreaSkeleton />}>
                        <AuthArea />
                    </Suspense>
                </div>
            </nav>
        </header>
    );
}

async function AuthArea() {
    const session = await getCurrentSession();

    if (session) {
        return (
            <UserMenu
                name={session.user.name}
                image={session.user.image}
                isAdmin={isAdmin(session.user.email)}
            />
        );
    }

    return (
        <div className="flex items-center gap-2.5">
            <Button
                asChild
                variant="default"
                size="default"
                className="cursor-pointer">
                <Link href="/sign-in">Sign in</Link>
            </Button>
        </div>
    );
}

function AuthAreaSkeleton() {
    return <div className="h-9 w-24" aria-hidden="true" />;
}
