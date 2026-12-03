import { cn } from "@/lib/utils";

/**
 * Handcrafted 14×14 Geometric Search Lens SVG
 */
export function SearchLensIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            className={cn("size-3.5 shrink-0 overflow-visible", className)}>
            <circle
                cx="5.5"
                cy="5.5"
                r="3.75"
                stroke="currentColor"
                strokeWidth="1.75"
            />
            <path
                d="M8.5 8.5L12.25 12.25"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
            />
        </svg>
    );
}

/**
 * Handcrafted 14×14 Stepped Momentum Sparkline
 * Lifts slightly on hover and illuminates in coral (#E97B77) when trending sort is active.
 */
export function TrendingVelocityIcon({
    active = false,
    className,
}: {
    active?: boolean;
    className?: string;
}) {
    return (
        <svg
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            className={cn(
                "size-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5",
                className,
            )}>
            {/* 3 Ascending Momentum Bars */}
            <rect
                x="1.75"
                y="8"
                width="2"
                height="4.5"
                rx="0.25"
                className={cn(
                    "transition-colors duration-150",
                    active ? "fill-[#E97B77]" : "fill-current opacity-40",
                )}
            />
            <rect
                x="5.5"
                y="5"
                width="2"
                height="7.5"
                rx="0.25"
                className={cn(
                    "transition-colors duration-150",
                    active ? "fill-[#E97B77]" : "fill-current opacity-70",
                )}
            />
            <rect
                x="9.25"
                y="2"
                width="2"
                height="10.5"
                rx="0.25"
                className={cn(
                    "transition-colors duration-150",
                    active ? "fill-[#E97B77]" : "fill-current",
                )}
            />
            {/* Upward Velocity Trajectory */}
            <path
                d="M2.5 6L6.5 3L11.5 1.5"
                stroke={active ? "#E97B77" : "currentColor"}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/**
 * Handcrafted 14×14 Chronological Dial
 * Hands smoothly spin 45° on hover and illuminate in sky blue (#8BB2DE) when recents sort is active.
 */
export function RecentsDialIcon({
    active = false,
    className,
}: {
    active?: boolean;
    className?: string;
}) {
    return (
        <svg
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
            className={cn("size-3.5 shrink-0 overflow-visible", className)}>
            {/* Outer Dial Ring */}
            <circle
                cx="7"
                cy="7"
                r="5.25"
                stroke={active ? "#8BB2DE" : "currentColor"}
                strokeWidth="1.5"
            />
            {/* Clock Hands: Rotate 45° on parent group hover */}
            <g className="origin-center transition-transform duration-300 ease-out group-hover:rotate-45">
                <path
                    d="M7 3.5V7L9.5 8.5"
                    stroke={active ? "#8BB2DE" : "currentColor"}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </g>
        </svg>
    );
}
