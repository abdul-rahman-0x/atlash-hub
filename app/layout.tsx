import type { Metadata, Viewport } from "next";
import { Outfit, Martian_Mono, Barlow_Semi_Condensed } from "next/font/google";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/react";

import "@/app/globals.css";

const outfit = Outfit({
    subsets: ["latin"],
});

const martianMono = Martian_Mono({
    subsets: ["latin"],
    variable: "--font-martian",
});

const barlow = Barlow_Semi_Condensed({
    subsets: ["latin"],
    weight: ["700", "800"],
    variable: "--font-barlow",
});

const SITE_URL =
    process.env.NEXT_PUBLIC_APP_URL || "https://atlash-hub.vercel.app";

export const viewport: Viewport = {
    themeColor: "#FBF7F0",
    width: "device-width",
    initialScale: 1,
};

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: "Atlash Hub — Curated Developer Tools & Micro-SaaS Directory",
        template: "%s | Atlash Hub",
    },
    description:
        "Discover human-verified developer tools, micro-SaaS utilities, and open-source software. Curated by makers and vetted by engineers for builders worldwide.",
    applicationName: "Atlash Hub",
    keywords: [
        "Atlash",
        "Atlash Hub",
        "developer tools directory",
        "micro-SaaS showcase",
        "open-source software",
        "indie maker products",
        "software engineering tools",
        "curated dev utilities",
        "product launch platform",
        "tech builder community",
    ],
    authors: [{ name: "Abdul", url: SITE_URL }],
    creator: "Abdul",
    publisher: "Atlash Hub",
    category: "technology",
    alternates: {
        canonical: "/",
    },
    openGraph: {
        type: "website",
        locale: "en_US",
        url: "/",
        siteName: "Atlash Hub",
        title: "Atlash Hub — Curated Developer Tools & Micro-SaaS Directory",
        description:
            "Discover human-verified developer tools, micro-SaaS utilities, and open-source software. Curated by makers and vetted by engineers.",
    },
    twitter: {
        card: "summary_large_image",
        title: "Atlash Hub — Curated Developer Tools & Micro-SaaS Directory",
        description:
            "Discover human-verified developer tools, micro-SaaS utilities, and open-source software built by makers.",
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
    icons: {
        icon: "/icon.svg",
        shortcut: "/icon.svg",
        apple: "/icon.svg",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body
                className={`${outfit.className} ${martianMono.variable} ${barlow.variable} antialiased relative min-h-screen bg-[#FBF7F0] selection:bg-[#E97B77] selection:text-foreground`}>
                {children}

                <Toaster
                    position="bottom-right"
                    richColors
                    closeButton
                    expand
                />

                <Analytics />
            </body>
        </html>
    );
}
