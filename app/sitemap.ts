import type { MetadataRoute } from "next";
import { getApprovedProductsForSitemap } from "@/lib/products/product-select";

function getSiteUrl(): string {
    const raw =
        process.env.NEXT_PUBLIC_APP_URL ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
            : "https://atlash-hub.vercel.app");

    return raw.replace(/\/+$/, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const siteUrl = getSiteUrl();
    const approvedProducts = await getApprovedProductsForSitemap();

    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: `${siteUrl}/`,
            lastModified: new Date(),
            changeFrequency: "daily",
            priority: 1,
        },
        {
            url: `${siteUrl}/explore`,
            lastModified: new Date(),
            changeFrequency: "daily",
            priority: 0.9,
        },
    ];

    const productRoutes: MetadataRoute.Sitemap = approvedProducts.map(
        (product) => ({
            url: `${siteUrl}/products/${encodeURIComponent(product.slug)}`,
            lastModified: product.updatedAt ?? product.createAt ?? new Date(),
            changeFrequency: "weekly",
            priority: 0.8,
        }),
    );

    return [...staticRoutes, ...productRoutes];
}
