import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FolderKanban } from "lucide-react";
import { getCurrentSession } from "@/lib/auth-session";
import {
    getCreatorDashboardStats,
    getCreatorProducts,
} from "@/lib/creator/creator-queries";
import { DashboardTab } from "@/types";
import DashboardStats from "@/components/dashboard/dashboard-stats";
import DashboardTabs from "@/components/dashboard/dashboard-tabs";
import CreatorProductCard from "@/components/dashboard/creator-product-card";
import BackHome from "@/components/common/back-home";
import EmptyState from "@/components/common/empty-state";

export const metadata: Metadata = {
    title: "Creator Dashboard | Atlash Hub",
    description: "Manage your submitted developer utilities, micro-SaaS, and view live directory metrics.",
};

interface DashboardPageProps {
    searchParams: Promise<{ tab?: string }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
    const session = await getCurrentSession();

    if (!session?.user?.id) {
        redirect("/sign-in?callbackUrl=/dashboard");
    }

    const { tab } = await searchParams;
    const activeTab: DashboardTab =
        tab === "approved" || tab === "pending" || tab === "rejected" || tab === "upvoted"
            ? tab
            : "all";

    const [stats, items] = await Promise.all([
        getCreatorDashboardStats(session.user.id),
        getCreatorProducts(session.user.id, activeTab),
    ]);

    return (
        <main className="min-h-screen bg-[#FAF9F6] text-[#0F201D] pt-12 pb-24 font-sans">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                {/* Navigation */}
                <div>
                    <BackHome href="/" label="Back to home" />
                </div>

                {/* Header (Cleaned up, no redundant floating submit button) */}
                <header className="border-b border-[#0F201D]/10 pb-8 text-left space-y-4">
                    <div>
                        <span className="bg-[#D2ECDB] text-[#0F201D] inline-flex items-center rounded-none border border-[#0F201D] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] font-mono shadow-[1px_1px_0px_0px_#0F201D]">
                            Creator Console &bull; Verified Workspace
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-none text-[#0F201D]">
                        Creator Dashboard
                    </h1>

                    <p className="text-base sm:text-lg text-[#0F201D]/70 font-medium leading-relaxed max-w-2xl">
                        Track the live status of your developer tools, update metadata, monitor community upvotes, and address moderation feedback.
                    </p>
                </header>

                {/* KPI Summary Cards */}
                <section className="space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-[#0F201D]/45 font-mono text-left">
                        Performance Overview
                    </h2>
                    <DashboardStats stats={stats} />
                </section>

                {/* Submissions Section */}
                <section className="space-y-6">
                    <DashboardTabs activeTab={activeTab} stats={stats} />

                    {items.length === 0 ? (
                        <div className="rounded-none border-2 border-dashed border-[#0F201D]/20 bg-white p-12 text-center shadow-[3px_3px_0px_0px_#0F201D]/10">
                            <EmptyState
                                message={
                                    activeTab === "upvoted"
                                        ? "No upvoted tools yet"
                                        : activeTab === "rejected"
                                            ? "No declined submissions"
                                            : activeTab === "pending"
                                                ? "No tools waiting in queue"
                                                : activeTab === "approved"
                                                    ? "No live tools yet"
                                                    : "No submissions recorded"
                                }
                                description={
                                    activeTab === "upvoted"
                                        ? "Explore the public directory and upvote tools that power your development workflow."
                                        : activeTab === "rejected"
                                            ? "All your submissions are either verified or currently pending moderation review."
                                            : activeTab === "pending"
                                                ? "All submitted tools have been processed by our editorial team."
                                                : "Launch your developer tool, library, or micro-SaaS on Atlash Hub."
                                }
                                icon={FolderKanban}
                                actionLabel={activeTab === "upvoted" ? "Explore Directory" : "Submit Your Tool"}
                                actionHref={activeTab === "upvoted" ? "/explore" : "/submit"}
                            />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {items.map((product) => (
                                <CreatorProductCard
                                    key={product.id}
                                    product={product}
                                    isUpvotedTab={activeTab === "upvoted"}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
