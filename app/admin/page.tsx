import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, History } from "lucide-react";

import { Button } from "@/components/ui/button";
import AdminStatsCard from "@/components/admin/stats-card";
import AdminPagination from "@/components/admin/admin-pagination";
import EmptyState from "@/components/common/empty-state";
import BackHome from "@/components/common/back-home";

import { getAdminDashboardData } from "@/lib/admin/admin-actions";
import { verifyAdmin } from "@/lib/admin/verify-admin";

export const metadata: Metadata = {
    title: "Admin Moderation | Atlash",
    description:
        "Role-based moderation console to review submissions, verify schema integrity, and manage products on Atlash Hub.",
};

export default async function AdminPage({
    searchParams,
}: {
    searchParams: Promise<{ tab?: string }>;
}) {
    // 1. Centralized RBAC barrier
    await verifyAdmin();

    // 2. Read URL Tab State
    const { tab = "pending" } = await searchParams;
    const activeTab = tab === "history" ? "history" : "pending";

    // 3. Single indexed query: Fetches platform metrics + initial window of 20 items (sorted DESC)
    const { stats, items, nextCursor, hasMore } = await getAdminDashboardData({
        tab: activeTab,
        limit: 20,
    });

    const totalProcessed = stats.approved + stats.rejected;

    return (
        <main className="min-h-screen bg-[#FAF9F6] text-[#0F201D] pt-12 pb-24 font-sans">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                {/* Navigation */}
                <div>
                    <BackHome href="/" label="Back to home" />
                </div>

                {/* Header */}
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

                {/* Platform Overview (Option 1: The Command Deck) */}
                <section className="space-y-3 text-left">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-[#0F201D]/45 font-mono">
                        Platform Overview
                    </h2>

                    <AdminStatsCard
                        all={stats.total}
                        thisMonth={stats.thisMonth}
                        pending={stats.pending}
                        approved={stats.approved}
                        rejected={stats.rejected}
                    />
                </section>

                {/* Submissions Section */}
                <section className="space-y-6 text-left">
                    {/* Header with Switcher Tabs */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#0F201D]/10 pb-4">
                        <div>
                            <h2 className="text-xs font-bold uppercase tracking-widest text-[#0F201D]/45 font-mono">
                                Moderation Queue
                            </h2>
                            <p className="text-xs text-[#0F201D]/60 mt-0.5">
                                {activeTab === "pending"
                                    ? "Tools awaiting review before public directory indexing"
                                    : "Historical audit log of approved and declined tools"}
                            </p>
                        </div>

                        {/* Linear-style Tab Group */}
                        <div className="flex items-center gap-2">
                            <Button
                                asChild
                                size="sm"
                                variant={activeTab === "pending" ? "default" : "outline"}
                                className={
                                    activeTab === "pending"
                                        ? "rounded-none border-2 border-[#0F201D] bg-[#0F201D] text-white font-mono text-xs font-bold shadow-[2px_2px_0px_0px_#E97B77]"
                                        : "rounded-none border-2 border-[#0F201D] bg-white text-[#0F201D] font-mono text-xs font-bold shadow-[2px_2px_0px_0px_#0F201D] hover:bg-[#FAF9F6]"
                                }>
                                <Link href="/admin?tab=pending" scroll={false}>
                                    Needs Review ({stats.pending})
                                </Link>
                            </Button>

                            <Button
                                asChild
                                size="sm"
                                variant={activeTab === "history" ? "default" : "outline"}
                                className={
                                    activeTab === "history"
                                        ? "rounded-none border-2 border-[#0F201D] bg-[#0F201D] text-white font-mono text-xs font-bold shadow-[2px_2px_0px_0px_#E97B77]"
                                        : "rounded-none border-2 border-[#0F201D] bg-white text-[#0F201D] font-mono text-xs font-bold shadow-[2px_2px_0px_0px_#0F201D] hover:bg-[#FAF9F6]"
                                }>
                                <Link href="/admin?tab=history" scroll={false}>
                                    Review History ({totalProcessed})
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {/* Active Queue with Keyset Pagination */}
                    {items.length === 0 ? (
                        <div className="rounded-none border-2 border-dashed border-[#0F201D]/20 bg-white p-12 text-center shadow-[3px_3px_0px_0px_#0F201D]/10">
                            <EmptyState
                                message={
                                    activeTab === "pending"
                                        ? "Backlog is clear"
                                        : "No review history"
                                }
                                description={
                                    activeTab === "pending"
                                        ? "All submissions have been moderated and published."
                                        : "Approved and declined products will appear here."
                                }
                                icon={
                                    activeTab === "pending"
                                        ? ShieldCheck
                                        : History
                                }
                            />
                        </div>
                    ) : (
                        <AdminPagination
                            key={activeTab}
                            tab={activeTab}
                            initialItems={items}
                            initialNextCursor={nextCursor}
                            initialHasMore={hasMore}
                        />
                    )}
                </section>
            </div>
        </main>
    );
}
