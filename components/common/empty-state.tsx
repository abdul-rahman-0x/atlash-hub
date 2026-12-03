import Link from "next/link";
import { LucideIcon, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
    message: string;
    description?: string;
    icon?: LucideIcon;
    actionLabel?: string;
    actionHref?: string;
    badgeText?: string;
}

/**
 * Handcrafted Interactive Index Blueprint Illustration
 */
function IndexBlueprintIllustration() {
    return (
        <div className="relative mb-6 flex items-center justify-center">
            {/* Subtle Ambient Offset Card Shadow */}
            <svg
                aria-hidden="true"
                viewBox="0 0 80 72"
                fill="none"
                className="h-18 w-20 transition-transform duration-300 group-hover:-translate-y-1">
                {/* Back Layered Card (Warm Yellow) */}
                <rect
                    x="18"
                    y="8"
                    width="48"
                    height="42"
                    fill="#FFE08A"
                    stroke="#0F201D"
                    strokeWidth="2"
                />

                {/* Middle Layered Card (Mint Sage) */}
                <rect
                    x="12"
                    y="14"
                    width="48"
                    height="42"
                    fill="#D2ECDB"
                    stroke="#0F201D"
                    strokeWidth="2"
                />

                {/* Front Main Card (Cream Surface) */}
                <rect
                    x="6"
                    y="20"
                    width="48"
                    height="42"
                    fill="#FAF9F6"
                    stroke="#0F201D"
                    strokeWidth="2"
                />

                {/* Structural Skeleton Lines Inside Card */}
                <rect x="13" y="28" width="16" height="4" fill="#0F201D" />
                <rect
                    x="13"
                    y="36"
                    width="32"
                    height="3"
                    fill="#0F201D"
                    fillOpacity="0.25"
                />
                <rect
                    x="13"
                    y="43"
                    width="24"
                    height="3"
                    fill="#0F201D"
                    fillOpacity="0.25"
                />

                {/* Bottom Action Tag Accent */}
                <rect
                    x="13"
                    y="51"
                    width="14"
                    height="5"
                    fill="#8BB2DE"
                    stroke="#0F201D"
                    strokeWidth="1.5"
                />
            </svg>

            {/* Live Pulsing Beacon Dot */}
            <span
                aria-hidden="true"
                className="absolute top-1 right-2 flex size-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E97B77] opacity-75" />
                <span className="relative inline-flex size-3 rounded-full border border-[#0F201D] bg-[#E97B77]" />
            </span>
        </div>
    );
}

export default function EmptyState({
    message,
    description,
    actionLabel = "Submit Your Project",
    actionHref = "/submit",
    badgeText = "INDEX QUEUE // OPEN FOR LAUNCHES",
}: EmptyStateProps) {
    return (
        <div className="group relative overflow-hidden rounded-none border-2 border-[#0F201D] bg-[#F7F7F2] px-6 py-12 lg:py-16 text-center shadow-[4px_4px_0px_0px_#0F201D] transition-colors">
            {/* Subtle Architectural Dot Pattern */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(#0F201D_1px,transparent_1px)] bg-size-[20px_20px] opacity-[0.04]"
            />

            <div className="relative z-10 flex flex-col items-center max-w-md mx-auto">
                {/* Status Badge */}
                <span className="mb-5 inline-flex items-center gap-2 rounded-none border border-[#0F201D]/20 bg-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0F201D]/65">
                    <span className="size-1.5 rounded-full bg-[#3D5F58]" />
                    {badgeText}
                </span>

                {/* Handcrafted Interactive Illustration */}
                <IndexBlueprintIllustration />

                {/* Heading */}
                <h3 className="text-2xl sm:text-3xl font-black tracking-tight mb-2.5 text-[#0F201D]">
                    {message}
                </h3>

                {/* Description */}
                {description && (
                    <p className="text-sm sm:text-base text-[#0F201D]/65 font-medium leading-relaxed mb-7">
                        {description}
                    </p>
                )}

                {/* Direct Action CTA */}
                {actionLabel && actionHref && (
                    <Button
                        asChild
                        className="h-11 px-6 rounded-none border-2 border-[#0F201D] bg-[#E97B77] text-[#0F201D] font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_0px_#0F201D] hover:bg-[#ff8e8a] hover:shadow-[1px_1px_0px_0px_#0F201D] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all cursor-pointer">
                        <Link href={actionHref}>
                            <span>{actionLabel}</span>
                            <ArrowRight className="ml-2 size-3.5 stroke-2.5" />
                        </Link>
                    </Button>
                )}
            </div>
        </div>
    );
}
