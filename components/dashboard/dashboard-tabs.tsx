import Link from "next/link";
import { DashboardTab, CreatorDashboardStats } from "@/types";
import { cn } from "@/lib/utils";

interface DashboardTabsProps {
    activeTab: DashboardTab;
    stats: CreatorDashboardStats;
}

export default function DashboardTabs({ activeTab, stats }: DashboardTabsProps) {
    const tabs: { id: DashboardTab; label: string; count: number }[] = [
        { id: "all", label: "All Submissions", count: stats.total },
        { id: "approved", label: "Live", count: stats.approved },
        { id: "pending", label: "Pending Review", count: stats.pending },
        { id: "rejected", label: "Declined", count: stats.rejected },
        { id: "upvoted", label: "Upvoted Tools", count: stats.upvoted },
    ];

    return (
        <div className="flex flex-wrap items-center gap-2 border-b-2 border-[#0F201D]/10 pb-4">
            {tabs.map(({ id, label, count }) => {
                const isActive = activeTab === id;

                return (
                    <Link
                        key={id}
                        href={id === "all" ? "/dashboard" : `/dashboard?tab=${id}`}
                        scroll={false}
                        className={cn(
                            "inline-flex items-center gap-2 h-9 px-3.5 rounded-none border-2 border-[#0F201D] font-mono text-xs font-bold transition-all duration-150 cursor-pointer",
                            isActive
                                ? "bg-[#0F201D] text-white shadow-[2px_2px_0px_0px_#E97B77]"
                                : "bg-white text-[#0F201D] shadow-[2px_2px_0px_0px_#0F201D] hover:bg-[#FAF9F6] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none",
                        )}>
                        <span>{label}</span>
                        <span
                            className={cn(
                                "rounded-none px-1.5 py-0.5 text-[10px] font-mono font-black leading-none",
                                isActive
                                    ? "bg-[#FFE08A] text-[#0F201D]"
                                    : "bg-[#0F201D]/10 text-[#0F201D]",
                            )}>
                            {count}
                        </span>
                    </Link>
                );
            })}
        </div>
    );
}
