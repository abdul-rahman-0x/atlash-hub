"use client";

import { useState, useEffect } from "react";
import { Loader2, X, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ProductType, CreatorEditProductInput, PRODUCT_LIMITS } from "@/types";
import {
    updateCreatorProductAction,
    resubmitProductAction,
} from "@/lib/creator/creator-actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface EditProductDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    product: ProductType;
    mode: "edit" | "resubmit";
}

function EditProductForm({
    product,
    mode,
    onClose,
}: {
    product: ProductType;
    mode: "edit" | "resubmit";
    onClose: () => void;
}) {
    const router = useRouter();
    const isResubmit = mode === "resubmit";

    const [name, setName] = useState(product.name);
    const [websiteUrl, setWebsiteUrl] = useState(product.websiteUrl ?? "");
    const [tagline, setTagline] = useState(product.tagline ?? "");
    const [description, setDescription] = useState(product.description ?? "");
    const [tags, setTags] = useState((product.tags ?? []).join(", "));
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isSubmitting) {
                onClose();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isSubmitting, onClose]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const payload: CreatorEditProductInput = {
            name,
            websiteUrl,
            tagline,
            description,
            tags,
        };

        try {
            const res = isResubmit
                ? await resubmitProductAction(product.id, payload)
                : await updateCreatorProductAction(product.id, payload);

            if (res.success) {
                toast.success(res.message);
                onClose();
                router.refresh();
            } else {
                toast.error(res.message);
            }
        } catch (err) {
            console.error(err);
            toast.error("Failed to save changes.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-none border-2 border-[#0F201D] bg-[#F7F7F2] p-6 sm:p-8 shadow-[6px_6px_0px_0px_#0F201D] text-left space-y-6 animate-in fade-in-50 zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#0F201D]/10 pb-4">
                <div>
                    <span className="rounded-none border border-[#0F201D] bg-[#FFE08A] px-2 py-0.5 text-[9px] font-mono font-black uppercase text-[#0F201D]">
                        {isResubmit ? "Fix & Resubmit" : "Draft Revision"}
                    </span>
                    <h2 className="mt-2 text-xl sm:text-2xl font-mono font-black text-[#0F201D]">
                        {isResubmit ? `Resubmit "${product.name}"` : `Edit "${product.name}"`}
                    </h2>
                </div>

                <button
                    type="button"
                    onClick={() => !isSubmitting && onClose()}
                    className="p-1 hover:bg-[#0F201D]/10 transition-colors cursor-pointer">
                    <X className="size-4" />
                </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                    <div className="flex items-center justify-between">
                        <Label className="text-[10px] font-mono font-bold uppercase text-[#0F201D]/60 flex items-center gap-1">
                            <Lock className="size-3" /> Canonical Slug (Locked)
                        </Label>
                        <span className="text-[9px] font-mono text-[#0F201D]/50">Permanent link</span>
                    </div>
                    <Input
                        disabled
                        value={`/products/${product.slug}`}
                        className="h-9 rounded-none border border-[#0F201D]/20 bg-black/5 font-mono text-xs text-[#0F201D]/60 cursor-not-allowed select-none"
                    />
                </div>

                <div className="space-y-1">
                    <Label htmlFor="edit-name" className="text-xs font-mono font-bold uppercase text-[#0F201D]">
                        Product Name *
                    </Label>
                    <Input
                        id="edit-name"
                        required
                        maxLength={PRODUCT_LIMITS.name}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-10 rounded-none border-2 border-[#0F201D] bg-white text-xs font-mono shadow-none focus-visible:ring-0"
                    />
                </div>

                <div className="space-y-1">
                    <Label htmlFor="edit-url" className="text-xs font-mono font-bold uppercase text-[#0F201D]">
                        Live Application URL *
                    </Label>
                    <Input
                        id="edit-url"
                        type="url"
                        required
                        maxLength={PRODUCT_LIMITS.websiteUrl}
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        className="h-10 rounded-none border-2 border-[#0F201D] bg-white text-xs font-mono shadow-none focus-visible:ring-0"
                    />
                </div>

                <div className="space-y-1">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="edit-tagline" className="text-xs font-mono font-bold uppercase text-[#0F201D]">
                            One-Line Tagline *
                        </Label>
                        <span className="text-[9px] font-mono text-[#0F201D]/50">
                            {tagline.length}/{PRODUCT_LIMITS.tagline}
                        </span>
                    </div>
                    <Input
                        id="edit-tagline"
                        required
                        maxLength={PRODUCT_LIMITS.tagline}
                        value={tagline}
                        onChange={(e) => setTagline(e.target.value)}
                        className="h-10 rounded-none border-2 border-[#0F201D] bg-white text-xs font-mono shadow-none focus-visible:ring-0"
                    />
                </div>

                <div className="space-y-1">
                    <Label htmlFor="edit-tags" className="text-xs font-mono font-bold uppercase text-[#0F201D]">
                        Tags (Comma-separated, max 6) *
                    </Label>
                    <Input
                        id="edit-tags"
                        required
                        maxLength={PRODUCT_LIMITS.tags}
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="Developer Tools, API, Open Source"
                        className="h-10 rounded-none border-2 border-[#0F201D] bg-white text-xs font-mono shadow-none focus-visible:ring-0"
                    />
                </div>

                <div className="space-y-1">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="edit-desc" className="text-xs font-mono font-bold uppercase text-[#0F201D]">
                            Full Story / Description *
                        </Label>
                        <span className="text-[9px] font-mono text-[#0F201D]/50">
                            {description.length}/{PRODUCT_LIMITS.description}
                        </span>
                    </div>
                    <Textarea
                        id="edit-desc"
                        required
                        maxLength={PRODUCT_LIMITS.description}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="min-h-25 rounded-none border-2 border-[#0F201D] bg-white text-xs font-mono resize-none shadow-none focus-visible:ring-0"
                    />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-[#0F201D]/10">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="h-10 rounded-none border-2 border-[#0F201D] font-mono text-xs font-bold">
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-10 px-6 rounded-none border-2 border-[#0F201D] bg-[#0F201D] text-white font-mono text-xs font-bold shadow-[2px_2px_0px_0px_#E97B77] cursor-pointer hover:bg-[#1A332F]">
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 size-3.5 animate-spin" />
                                Saving...
                            </>
                        ) : isResubmit ? (
                            "Resubmit for Review →"
                        ) : (
                            "Save Changes"
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}

export default function EditProductDialog({
    isOpen,
    onOpenChange,
    product,
    mode,
}: EditProductDialogProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-xs"
                onClick={() => onOpenChange(false)}
                aria-hidden="true"
            />
            <EditProductForm
                key={product.id}
                product={product}
                mode={mode}
                onClose={() => onOpenChange(false)}
            />
        </div>
    );
}
