import type { MetadataRoute } from "next";

function getSiteUrl(): string {
    const raw =
        process.env.NEXT_PUBLIC_APP_URL ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
            : "https://atlash-hub.vercel.app");

    return raw.replace(/\/+$/, "");
}

export default function robots(): MetadataRoute.Robots {
    const siteUrl = getSiteUrl();

    return {
        rules: [
            {
                userAgent: "*",
                allow: ["/", "/explore", "/products/"],
                disallow: [
                    "/admin",
                    "/dashboard",
                    "/submit",
                    "/sign-in",
                    "/confirmed",
                    "/api/",
                ],
            },
        ],
        sitemap: `${siteUrl}/sitemap.xml`,
    };
}
