import Link from "next/link";
import { Barlow_Semi_Condensed } from "next/font/google";
import { Button } from "@/components/ui/button";

const sectionHeadingFont = Barlow_Semi_Condensed({
    subsets: ["latin"],
    weight: ["700", "800"],
    display: "swap",
});

function MinimalPlusIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="mr-2 size-3.5 transition-transform duration-200 group-hover:rotate-90">
            <path
                d="M8 3V13M3 8H13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
            />
        </svg>
    );
}

function MinimalGridIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="mr-2 size-3.5">
            {/* Tool Card Frame */}
            <path
                d="M10.5 2.5H2.5V13.5H13.5V8.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="square"
            />
            {/* Card Title & Tag Lines */}
            <path
                d="M4.75 6.25H7.5M4.75 9.75H9.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="square"
            />
            {/* Crisp Square Search Lens Top-Right */}
            <g className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <rect
                    x="9.5"
                    y="2.5"
                    width="4"
                    height="4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                />
                <path
                    d="M13.25 6.25L14.5 7.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="square"
                />
            </g>
        </svg>
    );
}

function MinimalCheckIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="size-3.5 shrink-0 text-[#8BB2DE]">
            <path
                d="M3.5 8.5L6.5 11.5L12.5 4.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
            />
        </svg>
    );
}

const STEPS = [
    {
        step: "01",
        label: "SUBMIT",
        badgeStyle: "bg-[#FFE08A] text-[#0F201D]",
        title: "Share your product",
        description:
            "Add your product name, website link, tags, and a short summary in under two minutes.",
    },
    {
        step: "02",
        label: "REVIEW",
        badgeStyle: "bg-[#D2ECDB] text-[#0F201D]",
        title: "Checked before launch",
        description:
            "Every tool is reviewed for working links and real quality—and if anything needs fixing, you can update and resubmit from your dashboard.",
    },
    {
        step: "03",
        label: "GROW",
        badgeStyle: "bg-[#FAC9C2] text-[#0F201D]",
        title: "Go live & track visits",
        description:
            "Approved tools appear on Explore with a verified badge, community upvotes, and live visit stats in your Creator Dashboard.",
    },
] as const;

export default function SubmitSection() {
    return (
        <section className="relative w-full border-b-2 border-[#0F201D] bg-[#3D5F58] bg-[radial-gradient(ellipse_at_top_left,#4A736A_0%,#3D5F58_70%)] py-20 md:py-28 text-[#F7F7F2]">
            <div className="wrapper max-w-6xl mx-auto w-full px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                {/* Left Column: Minimal Heading, Copy & CTA */}
                <div className="flex flex-col items-start space-y-6 lg:col-span-6 text-left">
                    {/* Mono Tag with Pulsing Live Beacon */}
                    <div className="inline-flex items-center gap-2 rounded-none border-2 border-[#0F201D] bg-[#D2ECDB] px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F201D] shadow-[2px_2px_0px_0px_#0F201D]">
                        <span className="relative flex size-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0F201D] opacity-40" />
                            <span className="relative inline-flex size-2 rounded-full bg-[#0F201D]" />
                        </span>
                        <span>For Makers</span>
                    </div>

                    {/* Clean Left-Aligned Headline */}
                    <h2
                        className={`${sectionHeadingFont.className} font-extrabold text-[clamp(2.5rem,4.6vw,3.85rem)] tracking-[-0.03em] leading-[0.98] text-balance text-[#F7F7F2]`}>
                        Built something great?{" "}
                        <span className="text-[#8BB2DE]">
                            Ship it to builders.
                        </span>
                    </h2>

                    {/* Minimal Copy */}
                    <p className="text-base sm:text-lg text-[#E2E8E2] leading-relaxed max-w-md font-medium">
                        Submit your tool in minutes. Once approved, real developers can discover it, upvote it, and visit your site.
                    </p>

                    {/* Action Group */}
                    <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto">
                        <Button
                            asChild
                            size="lg"
                            className="group h-12 px-7 rounded-none border-2 border-[#0F201D] bg-[#E97B77] text-[#0F201D] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider shadow-[4px_4px_0px_0px_#0F201D] hover:bg-[#ff8e8a] hover:shadow-[2px_2px_0px_0px_#0F201D] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer">
                            <Link href="/submit">
                                <MinimalPlusIcon />
                                <span>List Your Product</span>
                            </Link>
                        </Button>

                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="group h-12 px-6 rounded-none border-2 border-[#0F201D] bg-[#F7F7F2] text-[#0F201D] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider shadow-[4px_4px_0px_0px_#0F201D] hover:bg-white hover:shadow-[2px_2px_0px_0px_#0F201D] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer">
                            <Link href="/explore">
                                <MinimalGridIcon />
                                <span>Browse Tools</span>
                            </Link>
                        </Button>
                    </div>

                    {/* Minimal Trust Line */}
                    <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 pt-2 text-xs font-mono text-[#D6DCD6]">
                        <span className="flex items-center gap-1.5">
                            <MinimalCheckIcon />
                            Free to list
                        </span>
                        <span className="flex items-center gap-1.5">
                            <MinimalCheckIcon />
                            Reviewed first
                        </span>
                        <span className="flex items-center gap-1.5">
                            <MinimalCheckIcon />
                            Live analytics
                        </span>
                    </div>
                </div>

                {/* Right Column: Balanced 3-Step Lifecycle Cards (Number darkens on hover) */}
                <div className="space-y-4 lg:col-span-6 w-full text-left">
                    {STEPS.map(({ step, label, badgeStyle, title, description }) => (
                        <div
                            key={step}
                            className="group rounded-none border-2 border-[#0F201D] bg-[#F7F7F2] p-5 sm:p-6 shadow-[4px_4px_0px_0px_#0F201D] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_#0F201D]">
                            <div className="flex items-center justify-between gap-2 border-b border-[#0F201D]/10 pb-2.5">
                                <span className="font-mono text-xs font-black tracking-wider text-[#0F201D]/45 transition-colors duration-200 group-hover:text-[#0F201D]">
                                    STEP {step}
                                </span>

                                <span
                                    className={`rounded-none border border-[#0F201D] px-2 py-0.5 text-[9px] font-mono font-black uppercase tracking-wider shadow-[1px_1px_0px_0px_#0F201D] ${badgeStyle}`}>
                                    {label}
                                </span>
                            </div>

                            <h3 className="mt-3 text-base sm:text-lg font-bold font-mono text-[#0F201D]">
                                {title}
                            </h3>
                            <p className="mt-1.5 text-xs sm:text-sm text-[#0F201D]/75 leading-relaxed font-medium">
                                {description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
