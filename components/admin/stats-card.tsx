import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminStatsCardProps {
    all: number;
    approved: number;
    pending: number;
    rejected: number;
    thisMonth?: number;
}

export default function AdminStatsCard({
    all,
    approved,
    pending,
    rejected,
    thisMonth = 0,
}: AdminStatsCardProps) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-left">
            {/* Left Hero Card: Needs Review (Active Backlog) */}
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

                    <p className="mt-4 font-mono text-4xl sm:text-5xl font-black tracking-tight text-[#0F201D] leading-none">
                        {pending}
                    </p>
                </div>

                <p className="mt-4 text-xs font-medium text-[#0F201D]/60 border-t border-[#0F201D]/10 pt-3">
                    Submissions awaiting verification before appearing on Explore.
                </p>
            </div>

            {/* Right Multi-Card Ledger: Total Pipeline + Sub-metrics */}
            <div className="lg:col-span-7 flex flex-col gap-4">
                {/* Total Submissions with Inline Monthly Momentum */}
                <div className="rounded-none border-2 border-[#0F201D] bg-white p-4 sm:p-5 shadow-[3px_3px_0px_0px_#0F201D]">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0F201D]/70">
                            Total Submissions
                        </span>

                        <div className="inline-flex items-center gap-1 rounded-none border border-[#0F201D] bg-[#E6DEFF] px-2 py-0.5 text-[10px] font-mono font-bold text-[#0F201D] shadow-[1px_1px_0px_0px_#0F201D]">
                            <ArrowUpRight className="size-3 text-[#0F201D]" />
                            <span>+{thisMonth} this month</span>
                        </div>
                    </div>

                    <div className="mt-2 flex items-baseline gap-3">
                        <span className="font-mono text-3xl sm:text-4xl font-black text-[#0F201D] leading-none">
                            {all}
                        </span>
                        <span className="text-xs text-[#0F201D]/50 font-mono">
                            all-time registry pipeline
                        </span>
                    </div>
                </div>

                {/* Sub-Metrics: Live on Explore & Declined */}
                <div className="grid grid-cols-2 gap-4">
                    {/* Live on Explore */}
                    <div className="rounded-none border-2 border-[#0F201D] bg-[#F2FBF0] p-4 shadow-[3px_3px_0px_0px_#0F201D]">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F201D]/70">
                                Live on Explore
                            </span>
                            <span className="rounded-none border border-[#0F201D] bg-[#D2ECDB] px-1.5 py-0.5 text-[9px] font-mono font-black uppercase text-[#0F201D]">
                                Live
                            </span>
                        </div>
                        <p className="mt-2 font-mono text-2xl sm:text-3xl font-black text-[#0F201D] leading-none">
                            {approved}
                        </p>
                    </div>

                    {/* Declined */}
                    <div className="rounded-none border-2 border-[#0F201D] bg-[#FFF5F5] p-4 shadow-[3px_3px_0px_0px_#0F201D]">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F201D]/70">
                                Declined
                            </span>
                            <span className="rounded-none border border-[#0F201D] bg-[#FAC9C2] px-1.5 py-0.5 text-[9px] font-mono font-black uppercase text-[#0F201D]">
                                Closed
                            </span>
                        </div>
                        <p className="mt-2 font-mono text-2xl sm:text-3xl font-black text-[#0F201D] leading-none">
                            {rejected}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
