import BackHome from "@/components/common/back-home";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
    return (
        <main className="min-h-screen bg-[#FAF9F6] text-[#0F201D] pt-12 pb-24 font-sans">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                {/* Static Navigation */}
                <div>
                    <BackHome href="/" label="Back to home" />
                </div>

                {/* Static Header Shell */}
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

                {/* KPI Skeletons */}
                <section className="space-y-3 text-left">
                    <div className="h-4 w-36 bg-[#0F201D]/10 rounded-none" />
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div
                                key={i}
                                className="rounded-none border-2 border-[#0F201D] bg-white p-5 shadow-[3px_3px_0px_0px_#0F201D]">
                                <div className="flex justify-between items-center">
                                    <Skeleton className="h-3 w-20 rounded-none bg-[#0F201D]/15" />
                                    <Skeleton className="h-4 w-12 rounded-none bg-[#0F201D]/10" />
                                </div>
                                <Skeleton className="h-8 w-14 rounded-none bg-[#0F201D]/20 mt-3" />
                                <Skeleton className="h-3 w-28 rounded-none bg-[#0F201D]/10 mt-2" />
                            </div>
                        ))}
                    </div>
                </section>

                {/* Tabs & Items Skeleton */}
                <section className="space-y-6 text-left">
                    <div className="flex flex-wrap gap-2 border-b-2 border-[#0F201D]/10 pb-4">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div
                                key={i}
                                className="h-9 w-28 rounded-none border-2 border-[#0F201D]/20 bg-white shadow-[2px_2px_0px_0px_#0F201D]/10"
                            />
                        ))}
                    </div>

                    <div className="space-y-4">
                        {[1, 2].map((i) => (
                            <div
                                key={i}
                                className="rounded-none border-2 border-[#0F201D] bg-white p-5 shadow-[3px_3px_0px_0px_#0F201D]">
                                <div className="flex justify-between items-center">
                                    <Skeleton className="h-5 w-40 rounded-none bg-[#0F201D]/20" />
                                    <Skeleton className="h-4 w-24 rounded-none bg-[#0F201D]/10" />
                                </div>
                                <Skeleton className="h-4 w-3/4 rounded-none bg-[#0F201D]/15 mt-3" />
                                <div className="mt-4 pt-3 border-t-2 border-[#0F201D]/10 flex justify-between">
                                    <Skeleton className="h-8 w-44 rounded-none bg-[#0F201D]/10" />
                                    <Skeleton className="h-8 w-20 rounded-none bg-[#0F201D]/10" />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}
