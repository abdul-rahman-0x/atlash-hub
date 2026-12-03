import Link from "next/link";
import Image from "next/image";
import logoIcon from "@/app/icon.svg";
import BrandRollTag from "./brand-roll-tag";

interface FooterLinkItem {
    label: string;
    href: string;
}

interface FooterSection {
    title: string;
    links: FooterLinkItem[];
}

const footerLinks: FooterSection[] = [
    {
        title: "Explore",
        links: [
            { label: "Directory", href: "/explore" },
            { label: "Recent Launches", href: "/explore?sort=recent" },
            { label: "Trending Picks", href: "/explore?sort=featured" },
        ],
    },
    {
        title: "Community",
        links: [
            { label: "Submit Project", href: "/submit" },
            { label: "Guidelines", href: "/guidelines" },
            { label: "Help & Support", href: "/support" },
        ],
    },
    {
        title: "Contact",
        links: [
            {
                label: "Contact Us",
                href: "mailto:abduls10x@gmail.com",
            },
        ],
    },
];

export default function Footer() {
    return (
        <footer className="overflow-hidden bg-background pt-20 pb-12 font-sans text-[#0F201D]">
            <div className="wrapper relative z-10 mx-auto max-w-5xl px-4 sm:px-6 md:px-8">
                {/* Main Content: Brand Column + Link Columns */}
                <div className="mb-16 flex flex-col justify-between gap-12 lg:flex-row lg:items-start">
                    {/* Brand Meta Block */}
                    <div className="max-w-xs space-y-4 text-left">
                        <Link
                            href="/"
                            aria-label="Atlash home"
                            className="group flex w-fit items-center gap-2.5 outline-none transition-transform duration-150 active:scale-95">
                            <Image
                                src={logoIcon}
                                alt="Atlash Logo"
                                width={24}
                                height={24}
                                className="h-6 w-auto shrink-0 transition-transform duration-200 group-hover:-rotate-6 sm:h-[22px]"
                            />
                            <span className="text-xl font-black uppercase leading-none tracking-[-0.03em] text-[#0F201D] transition-colors duration-150 group-hover:text-black">
                                Atlash
                            </span>
                        </Link>

                        <p className="text-xs sm:text-sm font-medium leading-relaxed text-[#0F201D]/70">
                            A curated index of developer tools, micro-SaaS, and open-source software. Built by makers, verified by the community.
                        </p>
                    </div>

                    {/* Responsive Links Grid (2 columns on mobile, 3 on sm+) */}
                    <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 sm:gap-x-12 lg:gap-x-16 text-left">
                        {footerLinks.map((section) => (
                            <div key={section.title} className="space-y-3">
                                <h4 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0F201D]/45">
                                    {section.title}
                                </h4>

                                <ul className="space-y-1.5">
                                    {section.links.map((link) => (
                                        <li key={link.label}>
                                            <Link
                                                href={link.href}
                                                className="inline-block py-1 text-xs sm:text-[13px] font-medium text-[#0F201D]/70 transition-all duration-150 hover:translate-x-0.5 hover:text-[#0F201D] hover:underline underline-offset-4">
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Legal & Copyright Bar */}
                <div className="flex flex-col items-center justify-between gap-4 border-t border-[#0F201D]/10 pt-8 sm:flex-row text-left">
                    <BrandRollTag />

                    <div className="flex items-center gap-4 text-xs font-medium text-[#0F201D]/60">
                        <Link
                            href="/terms"
                            className="py-1 transition-colors duration-150 hover:text-[#0F201D] hover:underline underline-offset-4">
                            Terms of service
                        </Link>
                        <span className="select-none text-[#0F201D]/25" aria-hidden="true">
                            •
                        </span>
                        <Link
                            href="/privacy"
                            className="py-1 transition-colors duration-150 hover:text-[#0F201D] hover:underline underline-offset-4">
                            Privacy policy
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
