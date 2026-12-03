import Link from "next/link";
import { Barlow_Semi_Condensed } from "next/font/google";
import { Button } from "@/components/ui/button";
import HeaderTag from "../common/header-tag";

const heroHeadingFont = Barlow_Semi_Condensed({
    subsets: ["latin"],
    weight: ["700", "800"],
    display: "swap",
});

function DirectoryGridIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="mr-2 size-4">
            {/* Active Indicator Dot */}
            <rect
                x="2.25"
                y="3.25"
                width="2.25"
                height="2.25"
                fill="currentColor"
                className="transition-transform duration-200 group-hover:translate-y-3.75"
            />
            <rect x="2.25" y="10.5" width="2.25" height="2.25" fill="currentColor" />
            {/* Index Lines */}
            <path
                d="M6.5 4.35H13.75M6.5 8H13.75M6.5 11.65H13.75"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="square"
            />
        </svg>
    );
}

function AddToIndexIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="mr-2 size-4 transition-transform duration-200 group-hover:rotate-90">
            <path
                d="M8 2.5V13.5M2.5 8H13.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
            />
        </svg>
    );
}

export default function HeroSection() {
    return (
        <section className="relative flex min-h-[calc(100svh-5rem)] w-full items-center justify-center overflow-hidden border-b-2 border-[#0F201D] bg-[#3D5F58] bg-[radial-gradient(ellipse_at_center,#4A736A_0%,#3D5F58_68%)] py-16 text-[#F7F7F2]">
            <div className="wrapper relative z-10 max-w-4xl mx-auto px-6 sm:px-8 flex flex-col items-center text-center">
                {/* Header Meta Badge */}
                <HeaderTag
                    firstTitle="Curated by makers"
                    secondTitle="Verified for developers"
                />

                {/* Display Headline */}
                <h1
                    className={`${heroHeadingFont.className} mt-6 mb-5 text-[clamp(2.75rem,7.5vw,5.75rem)] font-extrabold tracking-[-0.03em] leading-[0.94] text-balance text-[#F7F7F2]`}>
                    Discover the tools
                    <br />
                    <span className="text-[#8BB2DE]">
                        builders are shipping.
                    </span>
                </h1>

                {/* Subtitle */}
                <p className="mb-9 max-w-2xl text-base sm:text-lg lg:text-xl font-medium leading-relaxed text-[#E2E8E2]">
                    A structured directory of modern developer utilities, micro-SaaS, and open-source software. Explore verified tools vetted by real engineers, or launch your own work directly to an active technical audience.
                </p>

                {/* Tactile Button Group */}
                <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
                    <Button
                        asChild
                        size="lg"
                        className="group w-full sm:w-auto h-12 px-8 rounded-none border-2 border-[#0F201D] bg-[#E97B77] text-[#0F201D] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider shadow-[4px_4px_0px_0px_#0F201D] hover:bg-[#ff8e8a] hover:shadow-[2px_2px_0px_0px_#0F201D] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer">
                        <Link href="/explore">
                            <DirectoryGridIcon />
                            <span>Explore Tools</span>
                        </Link>
                    </Button>

                    <Button
                        asChild
                        variant="outline"
                        size="lg"
                        className="group w-full sm:w-auto h-12 px-7 rounded-none border-2 border-[#0F201D] bg-[#F7F7F2] text-[#0F201D] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider shadow-[4px_4px_0px_0px_#0F201D] hover:bg-white hover:shadow-[2px_2px_0px_0px_#0F201D] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer">
                        <Link href="/submit">
                            <AddToIndexIcon />
                            <span>Share Your Project</span>
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}
