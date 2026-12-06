import { CreatorDashboardStats } from "@/types";

export default function DashboardStats({ stats }: { stats: CreatorDashboardStats }) {
    return (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 text-left">
            {/* Total Submissions */}
            <div className="rounded-none border-2 border-[#0F201D] bg-white p-4 sm:p-5 shadow-[3px_3px_0px_0px_#0F201D]">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0F201D]/60">
                        Total Submitted
                    </span>
                    <span className="rounded-none border border-[#0F201D] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[9px] font-black uppercase tracking-wider text-[#0F201D]">
                        REGISTRY
                    </span>
                </div>
                <p className="mt-2 font-mono text-3xl sm:text-4xl font-black text-[#0F201D] leading-none">
                    {stats.total}
                </p>
                <p className="mt-2 text-[11px] font-mono text-[#0F201D]/50 leading-normal">
                    Across all submission stages
                </p>
            </div>

            {/* Live Tools */}
            <div className="rounded-none border-2 border-[#0F201D] bg-[#F2FBF0] p-4 sm:p-5 shadow-[3px_3px_0px_0px_#0F201D]">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0F201D]/60">
                        Live on Explore
                    </span>
                    <span className="rounded-none border border-[#0F201D] bg-[#D2ECDB] px-1.5 py-0.5 font-mono text-[9px] font-black uppercase text-[#0F201D]">
                        ACTIVE
                    </span>
                </div>
                <p className="mt-2 font-mono text-3xl sm:text-4xl font-black text-[#0F201D] leading-none">
                    {stats.approved}
                </p>
                <p className="mt-2 text-[11px] font-mono text-emerald-800 font-bold leading-normal">
                    ▲ {stats.totalVotesReceived} community votes received
                </p>
            </div>

            {/* Pending Review */}
            <div className="rounded-none border-2 border-[#0F201D] bg-[#FFFDF5] p-4 sm:p-5 shadow-[3px_3px_0px_0px_#0F201D]">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0F201D]/60">
                        Pending Review
                    </span>
                    <span className="rounded-none border border-[#0F201D] bg-[#FFE08A] px-1.5 py-0.5 font-mono text-[9px] font-black uppercase text-[#0F201D]">
                        QUEUE
                    </span>
                </div>
                <p className="mt-2 font-mono text-3xl sm:text-4xl font-black text-[#0F201D] leading-none">
                    {stats.pending}
                </p>
                <p className="mt-2 text-[11px] font-mono text-[#0F201D]/50 leading-normal">
                    In verification queue (&lt;24h)
                </p>
            </div>

            {/* Declined */}
            <div className="rounded-none border-2 border-[#0F201D] bg-[#FFF5F5] p-4 sm:p-5 shadow-[3px_3px_0px_0px_#0F201D]">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0F201D]/60">
                        Declined
                    </span>
                    <span className="rounded-none border border-[#0F201D] bg-[#FAC9C2] px-1.5 py-0.5 font-mono text-[9px] font-black uppercase text-[#0F201D]">
                        FEEDBACK
                    </span>
                </div>
                <p className="mt-2 font-mono text-3xl sm:text-4xl font-black text-[#0F201D] leading-none">
                    {stats.rejected}
                </p>
                <p className="mt-2 text-[11px] font-mono text-[#C93B2B] font-bold leading-normal">
                    Actionable creator revision
                </p>
            </div>
        </div>
    );
}
