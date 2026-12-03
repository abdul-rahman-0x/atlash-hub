import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import SubmitContent from "./submit-content";

export const metadata: Metadata = {
  title: "Launch Your Project",
  description:
    "Submit your startup, AI tool, side project, SaaS, developer product, or experiment to Atlash. Share what you've built, get discovered by builders, and showcase your work to the community.",
  keywords: [
    "submit startup",
    "launch product",
    "share side project",
    "developer showcase",
    "product launch platform",
    "AI tools directory",
    "startup showcase",
    "indie hackers",
    "maker community",
    "developer products",
    "software showcase",
    "SaaS launch",
    "product discovery",
    "build in public",
    "startup community",
    "launch your startup",
    "share your project",
    "tech products",
    "founder community",
    "Atlash",
  ],
  openGraph: {
    title: "Launch Your Project | Atlash Hub",
    description:
      "Share your startup, side project, AI tool, or developer product with builders worldwide and get discovered.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Launch Your Project | Atlash Hub",
    description:
      "Submit your product, share your story, and get discovered by the builder community.",
  },
};

// Minimal inline fallback while auth.api.getSession verifies request headers.
function SubmitFallback() {
  return (
    <div className="min-h-[calc(100vh-8rem)] w-full flex items-center justify-center">
      <div className="inline-flex items-center gap-2.5 font-mono text-xs font-medium uppercase tracking-wider text-[#0F201D]/60">
        <Loader2 className="size-4 animate-spin text-[#0F201D]" />
        <span>Loading...</span>
      </div>
    </div>
  );
}

export default function SubmitPage() {
  return (
    <section className="py-10 lg:py-16 bg-background">
      <div className="wrapper">
        <Suspense fallback={<SubmitFallback />}>
          <SubmitContent />
        </Suspense>
      </div>
    </section>
  );
}
