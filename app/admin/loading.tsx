import { Skeleton } from "@/components/ui/skeleton";
import BackHome from "@/components/common/back-home";

export default function AdminLoading() {
    return (
        <main className="min-h-screen bg-[#FAF9F6] text-[#0F201D] pt-12 pb-24 font-sans">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                {/* 1. Static Navigation (Instant render, 0 CLS) */}
                <div>
                    <BackHome href="/" label="Back to home" />
                </div>

                {/* 2. Static Header Shell (Instant render) */}
                <header className="space-y-4 text-left border-b border-[#0F201D]/10 pb-8">
                    <div>
                        <span className="bg-[#D2ECDB] text-[#0F201D] inline-flex items-center rounded-none border border-[#0F201D] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] font-mono shadow-[1px_1px_0px_0px_#0F201D]">
                            Admin Console · RBAC Enforced
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-none text-[#0F201D]">
                        Product Moderation
                    </h1>

                    <p className="text-base sm:text-lg text-[#0F201D]/70 font-medium leading-relaxed max-w-2xl">
                        Review submissions, inspect repository integrity, and manage active listings across Atlash Hub.
                    </p>
                </header>

                {/* 3. Platform Overview: "The Command Deck" Skeleton */}
                <section className="space-y-3 text-left">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-[#0F201D]/45 font-mono">
                        Platform Overview
                    </h2>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                        {/* Left Hero: Needs Review */}
                        <div className="lg:col-span-5 rounded-none border-2 border-[#0F201D] bg-[#FFFDF5] p-5 sm:p-6 shadow-[3px_3px_0px_0px_#0F201D] flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F201D]/70">
                                        Needs Review
                                    </span>
                                    <span className="rounded-none border border-[#0F201D] bg-[#FFE08A] px-2 py-0.5 text-[9px] font-mono font-black uppercase tracking-wider text-[#0F201D] shadow-[1px_1px_0px_0px_#0F201D]">
                                        Active Backlog
                                    </span>
                                </div>

                                <div className="mt-4">
                                    <Skeleton className="h-10 sm:h-12 w-20 rounded-none bg-[#0F201D]/15" />
                                </div>
                            </div>

                            <p className="mt-4 text-xs font-medium text-[#0F201D]/60 border-t border-[#0F201D]/10 pt-3">
                                Submissions awaiting verification before appearing on Explore.
                            </p>
                        </div>

                        {/* Right Multi-Card Ledger */}
                        <div className="lg:col-span-7 flex flex-col gap-4">
                            {/* Total Submissions with Monthly Delta */}
                            <div className="rounded-none border-2 border-[#0F201D] bg-white p-4 sm:p-5 shadow-[3px_3px_0px_0px_#0F201D]">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F201D]/70">
                                        Total Submissions
                                    </span>
                                    <Skeleton className="h-5 w-24 rounded-none bg-[#E6DEFF] border border-[#0F201D]/20" />
                                </div>

                                <div className="mt-2 flex items-baseline gap-3">
                                    <Skeleton className="h-8 sm:h-9 w-16 rounded-none bg-[#0F201D]/15" />
                                    <span className="text-xs text-[#0F201D]/50 font-mono">
                                        all-time registry pipeline
                                    </span>
                                </div>
                            </div>

                            {/* Sub-metrics: Live on Explore & Declined */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="rounded-none border-2 border-[#0F201D] bg-[#F2FBF0] p-4 shadow-[3px_3px_0px_0px_#0F201D]">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F201D]/70">
                                            Live on Explore
                                        </span>
                                        <span className="rounded-none border border-[#0F201D] bg-[#D2ECDB] px-1.5 py-0.5 text-[9px] font-mono font-black uppercase text-[#0F201D]">
                                            Live
                                        </span>
                                    </div>
                                    <div className="mt-2">
                                        <Skeleton className="h-7 sm:h-8 w-14 rounded-none bg-[#0F201D]/15" />
                                    </div>
                                </div>

                                <div className="rounded-none border-2 border-[#0F201D] bg-[#FFF5F5] p-4 shadow-[3px_3px_0px_0px_#0F201D]">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F201D]/70">
                                            Declined
                                        </span>
                                        <span className="rounded-none border border-[#0F201D] bg-[#FAC9C2] px-1.5 py-0.5 text-[9px] font-mono font-black uppercase text-[#0F201D]">
                                            Closed
                                        </span>
                                    </div>
                                    <div className="mt-2">
                                        <Skeleton className="h-7 sm:h-8 w-14 rounded-none bg-[#0F201D]/15" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 4. Submissions Queue Section Skeleton */}
                <section className="space-y-6 text-left">
                    {/* Header with Switcher Tabs */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#0F201D]/10 pb-4">
                        <div>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-[#0F201D]/45 font-mono">
                                Moderation Queue
                            </h2>
                            <p className="text-xs text-[#0F201D]/60 mt-0.5">
                                Tools awaiting review before public directory indexing
                            </p>
                        </div>

                        {/* Switcher Tab Skeletons */}
                        <div className="flex items-center gap-2">
                            <div className="h-8 px-3 rounded-none border-2 border-[#0F201D] bg-[#0F201D] text-white font-mono text-xs font-bold shadow-[2px_2px_0px_0px_#E97B77] inline-flex items-center gap-1.5">
                                <span>Needs Review</span>
                                <Skeleton className="h-3 w-5 rounded-none bg-white/40" />
                            </div>

                            <div className="h-8 px-3 rounded-none border-2 border-[#0F201D] bg-white text-[#0F201D] font-mono text-xs font-bold shadow-[2px_2px_0px_0px_#0F201D] inline-flex items-center gap-1.5">
                                <span>Review History</span>
                                <Skeleton className="h-3 w-5 rounded-none bg-[#0F201D]/20" />
                            </div>
                        </div>
                    </div>

                    {/* 3 Queue Cards matching AdminProductCard structure */}
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <article
                                key={i}
                                className="rounded-none border-2 border-[#0F201D] bg-white p-5 shadow-[3px_3px_0px_0px_#0F201D] text-left">
                                {/* Row 1: Title, Badge & Link Skeletons */}
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <Skeleton className="h-6 w-40 sm:w-52 bg-[#0F201D]/15 rounded-none" />
                                        <Skeleton className="h-4.5 w-20 bg-[#FFE08A]/60 rounded-none border border-[#0F201D]/20" />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Skeleton className="h-5 w-16 bg-[#0F201D]/10 rounded-none border border-[#0F201D]/20" />
                                        <Skeleton className="h-5 w-20 bg-[#0F201D]/10 rounded-none border border-[#0F201D]/20" />
                                    </div>
                                </div>

                                {/* Row 2: Tagline Skeleton */}
                                <div className="mt-2.5 space-y-1.5">
                                    <Skeleton className="h-3.5 w-4/5 sm:w-2/3 bg-[#0F201D]/10 rounded-none" />
                                </div>

                                {/* Row 3: Metadata Strip (Author, Date, Tags) */}
                                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-y-2 border-t border-[#0F201D]/10 pt-3">
                                    <div className="flex items-center gap-4">
                                        <Skeleton className="h-3.5 w-24 bg-[#0F201D]/10 rounded-none" />
                                        <Skeleton className="h-3.5 w-20 bg-[#0F201D]/10 rounded-none" />
                                    </div>

                                    <div className="flex gap-1.5">
                                        <Skeleton className="h-4 w-14 bg-[#0F201D]/10 rounded-none" />
                                        <Skeleton className="h-4 w-16 bg-[#0F201D]/10 rounded-none" />
                                        <Skeleton className="h-4 w-12 bg-[#0F201D]/10 rounded-none" />
                                    </div>
                                </div>

                                {/* Row 4: Action Bar (Approve/Decline on Left, Delete on Right) */}
                                <div className="mt-4 flex items-center justify-between border-t-2 border-[#0F201D]/10 pt-3">
                                    <div className="flex items-center gap-2">
                                        <Skeleton className="h-8 w-20 rounded-none border-2 border-[#0F201D]/20 bg-[#D2ECDB]/40" />
                                        <Skeleton className="h-8 w-20 rounded-none border-2 border-[#0F201D]/20 bg-[#FAC9C2]/40" />
                                    </div>

                                    <Skeleton className="h-8 w-16 rounded-none border border-[#0F201D]/20 bg-[#0F201D]/5" />
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}
