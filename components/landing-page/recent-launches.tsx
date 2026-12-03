import { Suspense } from "react";
import { Inbox } from "lucide-react";
import SectionHeader from "@/components/common/section-header";
import ProductCard from "@/components/products/product-card";
import EmptyState from "@/components/common/empty-state";
import { ProductGridSkeleton } from "@/components/products/product-skeleton";
import { getRecentProducts } from "@/lib/products/product-select";
import { getCurrentSession } from "@/lib/auth-session";

async function RecentLaunchesGrid() {
    const session = await getCurrentSession();
    const recentProducts = await getRecentProducts(session?.user?.id ?? null);

    if (recentProducts.length === 0) {
        return (
            <EmptyState
                message="No recent products"
                description="Be the first builder to submit your project."
                icon={Inbox}
            />
        );
    }

    return (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {recentProducts.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    hasVoted={product.hasVoted}
                />
            ))}
        </div>
    );
}

export default function RecentLaunches() {
    return (
        <section className="relative w-full border-b-2 border-[#0F201D] bg-background py-20 md:py-28">
            <div className="wrapper">
                <SectionHeader
                    title={
                        <>
                            Recently{" "}
                            <span className="text-[#E53A28]">launched</span>
                        </>
                    }
                    description="The latest verified developer tools submitted by builders."
                    href="/explore?sort=recent"
                />

                <Suspense fallback={<ProductGridSkeleton itemCount={3} />}>
                    <RecentLaunchesGrid />
                </Suspense>
            </div>
        </section>
    );
}
