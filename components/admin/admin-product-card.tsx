"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, ExternalLink, Trash2, User, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ProductType } from "@/types";
import { deleteProductAction } from "@/lib/admin/admin-actions";
import { cn } from "@/lib/utils";

import AdminActions from "./admin-actions";
import ModerationReasonDialog from "./moderation-reason-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AdminProductCard({
    product,
}: {
    product: ProductType;
}) {
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    async function handleConfirmDelete(reason: string) {
        setIsDeleting(true);
        try {
            const res = await deleteProductAction(product.id, reason);
            if (res.success) {
                toast.success(res.message);
                setIsDeleteDialogOpen(false);
            } else {
                toast.error(res.message);
            }
            router.refresh();
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete product.");
        } finally {
            setIsDeleting(false);
        }
    }

    const submittedDate = product.createAt
        ? new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(new Date(product.createAt))
        : "Unknown";

    return (
        <article className="rounded-none border-2 border-[#0F201D] bg-white p-5 shadow-[3px_3px_0px_0px_#0F201D] transition-all text-left">
            {/* Header: Title, Status Badge, External Links */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-mono text-lg font-bold tracking-tight text-[#0F201D] sm:text-xl">
                        {product.name}
                    </h3>

                    <Badge
                        className={cn(
                            "rounded-none border border-[#0F201D] px-2 py-0.5 text-[10px] font-mono font-black uppercase tracking-wider shadow-[1px_1px_0px_0px_#0F201D]",
                            product.status === "pending" && "bg-[#FFE08A] text-[#0F201D]",
                            product.status === "approved" && "bg-[#D2ECDB] text-[#0F201D]",
                            product.status === "rejected" && "bg-[#FAC9C2] text-[#0F201D]",
                        )}>
                        {product.status === "pending" ? "Needs Review" : product.status === "approved" ? "Live" : "Declined"}
                    </Badge>
                </div>

                <div className="flex items-center gap-2">
                    {product.websiteUrl && (
                        <Link
                            href={product.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-none border border-[#0F201D] bg-white px-2 py-0.5 text-[11px] font-mono font-bold text-[#0F201D] shadow-[1px_1px_0px_0px_#0F201D] hover:bg-[#F7F7F2] transition">
                            <ExternalLink className="size-3" />
                            <span>Visit site ↗</span>
                        </Link>
                    )}
                </div>
            </div>

            {/* Tagline Summary */}
            <p className="mt-2.5 text-xs font-medium leading-relaxed text-[#0F201D]/75 sm:text-sm line-clamp-2">
                {product.tagline}
            </p>

            {/* Editorial Moderation Reason Note (On Declined / History items) */}
            {product.status === "rejected" && product.moderationReason && (
                <div className="mt-3 border-l-2 border-[#C93B2B] bg-[#FFF5F5] p-2.5 text-xs text-[#0F201D]">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C93B2B] block mb-0.5">
                        Decline Feedback:
                    </span>
                    <p className="font-medium text-[#4A5553]">{product.moderationReason}</p>
                </div>
            )}

            {/* Metadata Strip */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-y-2 border-t border-[#0F201D]/10 pt-3 text-xs text-[#0F201D]/60">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <div className="flex items-center gap-1.5">
                        <User className="size-3.5 text-[#0F201D]/40" />
                        <span className="font-semibold text-[#0F201D]">
                            {product.submittedBy || "Anonymous"}
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-[11px]">
                        <Calendar className="size-3.5 text-[#0F201D]/40" />
                        <span>{submittedDate}</span>
                    </div>
                </div>

                {product.tags && product.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {product.tags.map((tag) => (
                            <span
                                key={tag}
                                className="rounded-none border border-[#0F201D]/20 bg-[#FAF9F6] px-1.5 py-0.5 text-[10px] font-mono font-medium text-[#0F201D]">
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Action Bar Footer */}
            <div className="mt-4 flex items-center justify-between border-t-2 border-[#0F201D]/10 pt-3">
                <AdminActions
                    productId={product.id}
                    status={product.status ?? ""}
                    productName={product.name}
                />

                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsDeleteDialogOpen(true)}
                    disabled={isDeleting}
                    className="h-8 rounded-none border border-[#0F201D]/40 bg-white px-2.5 font-mono text-xs font-bold text-[#0F201D]/70 shadow-[1px_1px_0px_0px_#0F201D] hover:bg-[#FFF3F3] hover:text-[#C93B2B] hover:border-[#C93B2B] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer">
                    {isDeleting ? (
                        <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                    ) : (
                        <Trash2 className="mr-1.5 size-3.5" />
                    )}
                    <span>{isDeleting ? "Deleting..." : "Delete"}</span>
                </Button>
            </div>

            <ModerationReasonDialog
                isOpen={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                mode="delete"
                productName={product.name}
                isSubmitting={isDeleting}
                onConfirm={handleConfirmDelete}
            />
        </article>
    );
}
