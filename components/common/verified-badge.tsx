import { cn } from "@/lib/utils";

interface VerifiedBadgeProps {
    variant?: "default" | "compact";
    className?: string;
}

/**
 * Handcrafted 8-Point Geometric Verification Seal
 * Features an outer rosette that rotates 45° on hover while the central checkmark stays steady.
 */
function VerifiedSeal({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className={cn("size-3.5 shrink-0 overflow-visible", className)}>
            {/* Outer Rosette: spins 45° on parent group hover */}
            <g className="origin-center transition-transform duration-500 ease-out group-hover:rotate-45">
                <rect
                    x="2.2"
                    y="2.2"
                    width="11.6"
                    height="11.6"
                    rx="1.75"
                    className="fill-emerald-600"
                />
                <rect
                    x="2.2"
                    y="2.2"
                    width="11.6"
                    height="11.6"
                    rx="1.75"
                    transform="rotate(45 8 8)"
                    className="fill-emerald-600"
                />
            </g>

            {/* Anchored Central Checkmark (stays rock-steady) */}
            <path
                d="M5.2 8.2L7.1 10.1L10.8 6"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function VerifiedBadge({
    variant = "default",
    className,
}: VerifiedBadgeProps) {
    const isCompact = variant === "compact";

    return (
        <span
            title="Human-vetted by Atlash engineers"
            className={cn(
                "group/badge inline-flex items-center gap-1.5 rounded-[6px] border border-[#0F201D]/15 bg-white/70 font-mono font-bold uppercase tracking-[0.08em] text-[#0F201D]/75 transition-all select-none cursor-default",
                isCompact ? "px-2 py-0.5 text-[9px]" : "px-2.5 py-1 text-[10px]",
                "hover:border-[#0F201D]/30 hover:bg-white hover:text-[#0F201D] shadow-[1px_1px_0px_0px_rgba(15,32,29,0.06)]",
                className,
            )}>
            <VerifiedSeal />
            <span>{isCompact ? "Verified" : "Verified Tool"}</span>
        </span>
    );
}
