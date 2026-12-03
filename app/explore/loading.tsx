import BackHome from "@/components/common/back-home";
import SectionHeader from "@/components/common/section-header";
import ProductSkeleton from "@/components/products/product-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import {
    SearchLensIcon,
    TrendingVelocityIcon,
    RecentsDialIcon,
} from "@/components/products/explorer-icons";

export default function ExploreLoading() {
    return (
        <main className="pt-20 pb-20">
            <div className="wrapper">
                <div className="mb-8">
                    <BackHome />
                </div>

                <SectionHeader
                    title={
                        <>
                            Find what{" "}
                            <span className="text-[#F5B726]">builders use.</span>
                        </>
                    }
                    description="Browse curated developer tools, micro-SaaS, and open-source software vetted by the community."
                    hideButton={true}
                />

                {/* Static Search & Filter Control Panel Shell */}
                <div className="space-y-6 mb-8">
                    {/* Search Bar Shell */}
                    <div className="flex h-10 w-full items-stretch border-2 border-[#0F201D] bg-background shadow-[3px_3px_0px_0px_#0F201D]">
                        <div className="flex w-10 shrink-0 select-none items-center justify-center border-r-2 border-[#0F201D] bg-[#0F201D]/[0.05]">
                            <SearchLensIcon className="text-[#0F201D]/40" />
                        </div>
                        <div className="flex-1 flex items-center px-3.5 text-xs font-mono text-muted-foreground/40">
                            Search by name, tagline, or tags...
                        </div>
                    </div>

                    {/* Result Count Shimmer & Static Sort Tabs Shell */}
                    <div className="flex flex-col justify-between gap-4 px-1 sm:flex-row sm:items-center">
                        <div className="flex shrink-0 items-center">
                            <Skeleton className="h-4 w-28 bg-[#0F201D]/10 rounded-none" />
                        </div>

                        {/* Static Sorting Tabs Shell (Matches default Trending active state) */}
                        <div className="flex h-10 shrink-0 items-stretch border-2 border-[#0F201D] bg-background shadow-[3px_3px_0px_0px_#0F201D] sm:self-auto font-mono text-xs font-bold uppercase tracking-wider">
                            <div className="h-full border-r-2 border-[#0F201D] px-4 flex items-center gap-2 bg-[#0F201D] text-[#F7F7F2]">
                                <TrendingVelocityIcon active={true} />
                                <span>Trending</span>
                            </div>
                            <div className="h-full px-4 flex items-center gap-2 text-[#0F201D]/70">
                                <RecentsDialIcon active={false} />
                                <span>Recents</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Granular Product Grid Skeleton */}
                <ProductSkeleton showHeader={false} count={6} />
            </div>
        </main>
    );
}
