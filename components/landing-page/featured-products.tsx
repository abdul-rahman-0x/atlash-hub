import { Suspense } from "react";
import SectionHeader from "@/components/common/section-header";
import ProductCard from "@/components/products/product-card";
import { ProductGridSkeleton } from "@/components/products/product-skeleton";
import { getFeaturedProducts } from "@/lib/products/product-select";
import { getCurrentSession } from "@/lib/auth-session";

async function FeaturedProductsGrid() {
    const session = await getCurrentSession();
    const featuredProducts = await getFeaturedProducts(session?.user?.id ?? null);

    return (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    hasVoted={product.hasVoted}
                />
            ))}
        </div>
    );
}

export default function FeaturedProducts() {
    return (
        <section className="relative w-full bg-background py-20 md:py-28">
            <div className="wrapper">
                <SectionHeader
                    title={
                        <>
                            Top picks this{" "}
                            <span className="text-[#E53A28]">week</span>
                        </>
                    }
                    description="The most upvoted tools and software across the community."
                    href="/explore?sort=featured"
                />

                <Suspense fallback={<ProductGridSkeleton itemCount={6} />}>
                    <FeaturedProductsGrid />
                </Suspense>
            </div>
        </section>
    );
}
