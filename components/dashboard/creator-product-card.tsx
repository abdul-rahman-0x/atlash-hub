"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Calendar,
    ExternalLink,
    Copy,
    Check,
    Edit3,
    Trash2,
    RefreshCw,
    Code2,
    Loader2,
    ArrowUpRight,
    Lock,
} from "lucide-react";
import { ProductType, UpvotedProductType } from "@/types";
import { withdrawProductAction } from "@/lib/creator/creator-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import EditProductDialog from "./edit-product-dialog";

export default function CreatorProductCard({
    product,
    isUpvotedTab = false,
}: {
    product: ProductType | UpvotedProductType;
    isUpvotedTab?: boolean;
}) {
    const router = useRouter();
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editMode, setEditMode] = useState<"edit" | "resubmit">("edit");
    const [isWithdrawing, setIsWithdrawing] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [copiedUrl, setCopiedUrl] = useState(false);
    const [copiedBadge, setCopiedBadge] = useState(false);

    const isLive = product.status === "approved";
    const isPending = product.status === "pending";
    const isDeclined = product.status === "rejected";

    const submittedDate = product.createAt
        ? new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(new Date(product.createAt))
        : "Unknown";

    const handleCopyUrl = () => {
        const origin = typeof window !== "undefined" ? window.location.origin : "https://atlash-hub.vercel.app";
        const url = `${origin}/products/${product.slug}`;
        navigator.clipboard.writeText(url);
        setCopiedUrl(true);
        toast.success("Product URL copied to clipboard!");
        setTimeout(() => setCopiedUrl(false), 2000);
    };

    const handleCopyBadge = () => {
        const origin = typeof window !== "undefined" ? window.location.origin : "https://atlash-hub.vercel.app";
        const productUrl = `${origin}/products/${product.slug}`;
        const badgeImageUrl = `https://img.shields.io/badge/Featured_on-Atlash_Hub-0F201D?style=for-the-badge&logoColor=white`;
        const markdown = `[![Featured on Atlash Hub](${badgeImageUrl})](${productUrl})`;
        navigator.clipboard.writeText(markdown);
        setCopiedBadge(true);
        toast.success("GitHub README Markdown badge copied!");
        setTimeout(() => setCopiedBadge(false), 2000);
    };

    const handleWithdrawOrDelete = async () => {
        setIsWithdrawing(true);
        try {
            const res = await withdrawProductAction(product.id);
            if (res.success) {
                toast.success(res.message);
                setShowDeleteConfirm(false);
                router.refresh();
            } else {
                toast.error(res.message);
            }
        } catch (err) {
            console.error(err);
            toast.error("Action failed.");
        } finally {
            setIsWithdrawing(false);
        }
    };

    const openEdit = (mode: "edit" | "resubmit") => {
        setEditMode(mode);
        setIsEditOpen(true);
    };

    const compactFormatter = new Intl.NumberFormat("en-US", {
        notation: "compact",
        maximumFractionDigits: 1,
    });

    function isSafeHttpUrl(url: string | null | undefined): url is string {
        if (!url) return false;
        return /^https?:\/\//i.test(url.trim());
    }

    return (
        <article className="rounded-none border-2 border-[#0F201D] bg-white p-5 shadow-[3px_3px_0px_0px_#0F201D] text-left transition-all">
            {/* Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-mono text-lg font-bold tracking-tight text-[#0F201D] sm:text-xl">
                        {product.name}
                    </h3>

                    <Badge
                        className={`rounded-none border border-[#0F201D] px-2 py-0.5 text-[10px] font-mono font-black uppercase tracking-wider shadow-[1px_1px_0px_0px_#0F201D] ${isLive
                            ? "bg-[#D2ECDB] text-[#0F201D]"
                            : isPending
                                ? "bg-[#FFE08A] text-[#0F201D]"
                                : "bg-[#FAC9C2] text-[#0F201D]"
                            }`}>
                        {isLive ? "Live on Explore" : isPending ? "Pending Review" : "Declined"}
                    </Badge>

                    {isLive && (
                        <div className="flex items-center gap-2.5 font-mono text-xs font-bold">
                            <span className="text-emerald-800">
                                ▲ {compactFormatter.format(product.voteCount)}{" "}
                                {product.voteCount === 1 ? "vote" : "votes"}
                            </span>
                            <span className="text-[#0F201D]/30">&bull;</span>
                            <span
                                title={`${product.visitCount} outbound site visits`}
                                className="text-[#0F201D]/75">
                                ↗ {compactFormatter.format(product.visitCount)}{" "}
                                {product.visitCount === 1 ? "visit" : "visits"}
                            </span>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    {isSafeHttpUrl(product.websiteUrl) && (
                        <a
                            href={product.websiteUrl.trim()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#0F201D]/70 hover:text-[#0F201D] hover:underline">
                            <span>Visit Site</span>
                            <ExternalLink className="size-3" />
                        </a>
                    )}

                    {isLive && (
                        <Link
                            href={`/products/${product.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#E53A28] hover:underline">
                            <span>View Public Page</span>
                            <ArrowUpRight className="size-3" />
                        </Link>
                    )}
                </div>
            </div>

            {/* Tagline */}
            <p className="mt-2 text-xs font-medium leading-relaxed text-[#0F201D]/75 sm:text-sm line-clamp-2">
                {product.tagline}
            </p>

            {/* Editorial Moderation Reason Banner on Declined Tools */}
            {isDeclined && product.moderationReason && (
                <div className="mt-3.5 border-l-2 border-[#C93B2B] bg-[#FFF5F5] p-3 text-xs text-[#0F201D] font-mono">
                    <span className="font-bold uppercase tracking-wider text-[#C93B2B] block mb-1">
                        Feedback from Moderator:
                    </span>
                    <p className="font-medium text-[#4A5553]">{product.moderationReason}</p>
                </div>
            )}

            {/* Metadata Strip */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-y-2 border-t border-[#0F201D]/10 pt-3 text-xs text-[#0F201D]/60 font-mono">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                        <Calendar className="size-3.5 text-[#0F201D]/40" />
                        <span>Submitted: {submittedDate}</span>
                    </div>
                </div>

                {product.tags && product.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {product.tags.map((tag) => (
                            <span
                                key={tag}
                                className="border border-[#0F201D]/20 bg-[#FAF9F6] px-1.5 py-0.5 text-[10px] font-mono font-medium text-[#0F201D]">
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Action Bar */}
            {!isUpvotedTab && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#0F201D]/10 pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Live Tool Share Utilities */}
                        {isLive && (
                            <>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={handleCopyUrl}
                                    className="h-8 rounded-none border border-[#0F201D] bg-white font-mono text-xs font-bold text-[#0F201D] hover:bg-[#FAF9F6] cursor-pointer">
                                    {copiedUrl ? <Check className="size-3 text-emerald-600 mr-1.5" /> : <Copy className="size-3 mr-1.5" />}
                                    <span>{copiedUrl ? "Copied!" : "Copy URL"}</span>
                                </Button>

                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={handleCopyBadge}
                                    className="h-8 rounded-none border border-[#0F201D] bg-white font-mono text-xs font-bold text-[#0F201D] hover:bg-[#FAF9F6] cursor-pointer">
                                    {copiedBadge ? <Check className="size-3 text-emerald-600 mr-1.5" /> : <Code2 className="size-3 mr-1.5" />}
                                    <span>{copiedBadge ? "Badge Copied!" : "Copy README Badge"}</span>
                                </Button>

                                {/* Immutability Indicator */}
                                <div
                                    title="Verified live listings are locked against direct edits to protect directory integrity."
                                    className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-none border border-[#0F201D]/20 bg-[#FAF9F6] font-mono text-[11px] font-bold text-[#0F201D]/60 select-none">
                                    <Lock className="size-3 text-[#0F201D]/50" />
                                    <span>Verified &amp; Locked</span>
                                </div>
                            </>
                        )}

                        {/* Quick Edit for Pending Only */}
                        {isPending && (
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openEdit("edit")}
                                className="h-8 rounded-none border border-[#0F201D] bg-[#F7F7F2] font-mono text-xs font-bold text-[#0F201D] hover:bg-white cursor-pointer">
                                <Edit3 className="size-3 mr-1.5" />
                                <span>Quick Edit</span>
                            </Button>
                        )}

                        {/* Fix & Resubmit for Declined Tools */}
                        {isDeclined && (
                            <Button
                                size="sm"
                                onClick={() => openEdit("resubmit")}
                                className="h-8 rounded-none border-2 border-[#0F201D] bg-[#0F201D] text-white font-mono text-xs font-bold hover:bg-[#1A332F] cursor-pointer shadow-[2px_2px_0px_0px_#FAC9C2]">
                                <RefreshCw className="size-3 mr-1.5" />
                                <span>Fix &amp; Resubmit Tool</span>
                            </Button>
                        )}
                    </div>

                    {/* Delete / Withdraw with confirmation on Live tools */}
                    <div>
                        {showDeleteConfirm ? (
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-[#C93B2B]">Confirm deletion?</span>
                                <Button
                                    size="sm"
                                    onClick={handleWithdrawOrDelete}
                                    disabled={isWithdrawing}
                                    className="h-8 rounded-none border-2 border-[#0F201D] bg-[#FAC9C2] font-mono text-xs font-bold text-[#0F201D] hover:bg-[#FF8080] cursor-pointer">
                                    {isWithdrawing ? <Loader2 className="size-3 animate-spin mr-1" /> : null}
                                    Yes, Delete
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className="h-8 rounded-none border border-[#0F201D] font-mono text-xs">
                                    Cancel
                                </Button>
                            </div>
                        ) : (
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => (isLive ? setShowDeleteConfirm(true) : handleWithdrawOrDelete())}
                                disabled={isWithdrawing}
                                className="h-8 rounded-none border border-[#0F201D]/40 bg-white font-mono text-xs font-bold text-[#0F201D]/70 hover:bg-[#FFF3F3] hover:text-[#C93B2B] hover:border-[#C93B2B] cursor-pointer">
                                {isWithdrawing ? (
                                    <Loader2 className="size-3 animate-spin mr-1" />
                                ) : (
                                    <Trash2 className="size-3 mr-1" />
                                )}
                                <span>{isPending ? "Withdraw" : "Delete"}</span>
                            </Button>
                        )}
                    </div>
                </div>
            )}

            {/* Edit / Resubmit Dialog (Only mounts for pending or rejected tools) */}
            <EditProductDialog
                isOpen={isEditOpen}
                onOpenChange={setIsEditOpen}
                product={product}
                mode={editMode}
            />
        </article>
    );
}
