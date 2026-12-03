import BackHome from "@/components/common/back-home";
import VerifiedBadge from "@/components/common/verified-badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
    return (
        <main className="min-h-screen bg-[#FAF9F6] text-[#0F201D] pt-16 pb-24">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* 1. Real Static Back Navigation (Instant render, 0 CLS) */}
                <div className="mb-10">
                    <BackHome href="/explore" label="Back to explore" />
                </div>

                {/* 2. Main 8/4 Split Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    {/* LEFT COLUMN: Core Content Stack (Spans 8 cols) */}
                    <div className="lg:col-span-8 space-y-8 text-left">
                        {/* Title & Badges Block */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2.5">
                                {/* Dynamic Status Pill Skeleton (Trending / Community Pick / New Launch) */}
                                <Skeleton className="h-[26px] w-24 rounded-[6px] bg-[#0F201D]/10" />

                                {/* Real Static Handcrafted Verified Badge (Pixel-identical to page.tsx) */}
                                <VerifiedBadge />
                            </div>

                            {/* Product Name Title Skeleton */}
                            <div className="space-y-2">
                                <Skeleton className="h-9 sm:h-12 w-3/4 max-w-lg rounded-none bg-[#0F201D]/15" />
                            </div>

                            {/* Product Tagline Skeleton */}
                            <div className="space-y-2 max-w-2xl pt-1">
                                <Skeleton className="h-5 sm:h-6 w-full rounded-none bg-[#0F201D]/10" />
                                <Skeleton className="h-5 sm:h-6 w-4/5 rounded-none bg-[#0F201D]/10" />
                            </div>
                        </div>

                        {/* Metadata Quick-Facts Bar */}
                        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 py-5 border-y border-[#0F201D]/10 text-left">
                            <div>
                                <span className="block text-[10px] font-bold uppercase tracking-widest text-[#0F201D]/45 font-mono">
                                    Maker
                                </span>
                                <Skeleton className="h-5 w-24 rounded-none bg-[#0F201D]/15 mt-0.5" />
                            </div>

                            <div className="hidden sm:block w-[1px] h-6 bg-[#0F201D]/10" />

                            <div>
                                <span className="block text-[10px] font-bold uppercase tracking-widest text-[#0F201D]/45 font-mono">
                                    Launched
                                </span>
                                <Skeleton className="h-5 w-24 rounded-none bg-[#0F201D]/15 mt-0.5" />
                            </div>

                            <div className="hidden sm:block w-[1px] h-6 bg-[#0F201D]/10" />

                            <div>
                                <span className="block text-[10px] font-bold uppercase tracking-widest text-[#0F201D]/45 font-mono">
                                    Community
                                </span>
                                <Skeleton className="h-5 w-20 rounded-none bg-[#0F201D]/15 mt-0.5" />
                            </div>
                        </div>

                        {/* Project Description Skeleton */}
                        <div className="space-y-3">
                            <h2 className="text-xs font-bold uppercase tracking-widest text-[#0F201D]/40 font-mono">
                                Overview
                            </h2>
                            <div className="space-y-2.5 max-w-3xl pt-1">
                                <Skeleton className="h-4 sm:h-5 w-full rounded-none bg-[#0F201D]/10" />
                                <Skeleton className="h-4 sm:h-5 w-full rounded-none bg-[#0F201D]/10" />
                                <Skeleton className="h-4 sm:h-5 w-5/6 rounded-none bg-[#0F201D]/10" />
                                <Skeleton className="h-4 sm:h-5 w-2/3 rounded-none bg-[#0F201D]/10" />
                            </div>
                        </div>

                        {/* Category Tags Skeleton */}
                        <div className="pt-6 border-t border-[#0F201D]/10">
                            <span className="block text-[10px] font-bold uppercase tracking-widest text-[#0F201D]/45 font-mono mb-3">
                                Categories
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                <Skeleton className="h-6 w-16 rounded-md bg-[#0F201D]/10" />
                                <Skeleton className="h-6 w-20 rounded-md bg-[#0F201D]/10" />
                                <Skeleton className="h-6 w-14 rounded-md bg-[#0F201D]/10" />
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Action Center Sidebar */}
                    <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-8 lg:pl-10 lg:border-l border-[#0F201D]/10">
                        {/* Live Product Launch Card */}
                        <div className="space-y-3 text-left">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-[#0F201D]/45 font-mono">
                                Live Product
                            </h3>
                            <p className="text-xs text-[#0F201D]/60 leading-relaxed">
                                Launch the external application to explore this tool live.
                            </p>
                            <Skeleton className="w-full h-12 rounded-xl border-2 border-[#0F201D]/20 bg-[#E27C72]/35" />
                        </div>

                        {/* Support Project Card */}
                        <div className="space-y-3 pt-6 border-t border-[#0F201D]/10 text-left">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-[#0F201D]/45 font-mono">
                                Support Project
                            </h3>
                            <p className="text-xs text-[#0F201D]/60 leading-relaxed">
                                Upvote to help this project climb the community leaderboard.
                            </p>
                            <Skeleton className="h-[34px] w-[72px] rounded-md border-2 border-[#0F201D]/15 bg-[#0F201D]/10" />
                        </div>
                    </aside>
                </div>
            </div>
        </main>
    );
}
