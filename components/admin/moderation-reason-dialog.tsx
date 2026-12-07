"use client";

import { useEffect, useState } from "react";
import { Loader2, AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ModerationPreset } from "@/types";

export const DECLINE_PRESETS: ModerationPreset[] = [
    {
        id: "broken-target",
        label: "Broken Demo / URL",
        reason: "The target website URL or demo application is unreachable or returned an error.",
    },
    {
        id: "missing-docs",
        label: "Lacks Documentation",
        reason: "The submission lacks sufficient technical documentation or a clear explanation of developer utility.",
    },
    {
        id: "duplicate",
        label: "Duplicate Listing",
        reason: "This project or repository has already been submitted and listed on Atlash Hub.",
    },
    {
        id: "not-dev-tool",
        label: "Not a Developer Tool",
        reason: "Atlash Hub is strictly curated for developer tools, libraries, infrastructure, and micro-SaaS.",
    },
];

export const DELETE_PRESETS: ModerationPreset[] = [
    {
        id: "spam-malware",
        label: "Malware / Phishing",
        reason: "Target application identified as suspicious, malicious, or violating developer security standards.",
    },
    {
        id: "guidelines",
        label: "Community Violations",
        reason: "This submission violates Atlash Hub community and publishing guidelines.",
    },
    {
        id: "author-request",
        label: "Author Removal Request",
        reason: "Permanently removed per creator/author request.",
    },
    {
        id: "defunct",
        label: "Abandoned / Defunct",
        reason: "Project has been shut down, abandoned, or is permanently non-operational.",
    },
];

interface ModerationReasonDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    mode: "decline" | "delete";
    productName?: string;
    isSubmitting: boolean;
    onConfirm: (reason: string) => Promise<void>;
}

function ModerationReasonForm({
    mode,
    productName,
    isSubmitting,
    onClose,
    onConfirm,
}: {
    mode: "decline" | "delete";
    productName: string;
    isSubmitting: boolean;
    onClose: () => void;
    onConfirm: (reason: string) => Promise<void>;
}) {
    const [reason, setReason] = useState("");
    const isDelete = mode === "delete";
    const presets = isDelete ? DELETE_PRESETS : DECLINE_PRESETS;
    const trimmedLength = reason.trim().length;
    const isValid = trimmedLength >= 3 && trimmedLength <= 300;

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isSubmitting) {
                onClose();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isSubmitting, onClose]);

    const handleSelectPreset = (presetReason: string) => {
        setReason(presetReason);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValid || isSubmitting) return;
        await onConfirm(reason.trim());
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="moderation-dialog-title"
            className="relative z-10 w-full max-w-lg rounded-none border-2 border-[#0F201D] bg-[#F7F7F2] p-6 shadow-[6px_6px_0px_0px_#0F201D] text-left space-y-5 animate-in fade-in-50 zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#0F201D]/10 pb-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span
                            className={`rounded-none border border-[#0F201D] px-2 py-0.5 text-[9px] font-mono font-black uppercase tracking-wider ${isDelete
                                    ? "bg-[#FAC9C2] text-[#0F201D]"
                                    : "bg-[#FFE08A] text-[#0F201D]"
                                }`}>
                            {isDelete
                                ? "Permanent Deletion"
                                : "Editorial Feedback"}
                        </span>
                    </div>
                    <h2
                        id="moderation-dialog-title"
                        className="mt-2 text-xl font-mono font-black text-[#0F201D]">
                        {isDelete
                            ? `Delete "${productName}"`
                            : `Decline "${productName}"`}
                    </h2>
                </div>

                <button
                    type="button"
                    aria-label="Close dialog"
                    onClick={() => !isSubmitting && onClose()}
                    className="p-1 hover:bg-[#0F201D]/10 transition-colors cursor-pointer">
                    <X className="size-4" />
                </button>
            </div>

            {/* Body Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* 1-Click Preset Pills */}
                <div className="space-y-2">
                    <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F201D]/60">
                        Quick Reason Presets (Click to Fill)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                        {presets.map((p) => (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => handleSelectPreset(p.reason)}
                                className="rounded-none border border-[#0F201D]/30 bg-white px-2 py-1 text-[11px] font-mono font-medium text-[#0F201D] hover:bg-[#0F201D] hover:text-white transition-colors cursor-pointer">
                                + {p.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Note Input */}
                <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                        <label
                            htmlFor="moderation-reason"
                            className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F201D]">
                            Moderation Feedback Notice (Sent to Creator)
                        </label>
                        <span
                            className={`text-[10px] font-mono font-bold ${trimmedLength > 300
                                    ? "text-red-600"
                                    : "text-[#0F201D]/60"
                                }`}>
                            {trimmedLength}/300
                        </span>
                    </div>

                    <Textarea
                        id="moderation-reason"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Provide respectful, constructive feedback explaining why this tool was declined or removed..."
                        className="min-h-27.5 rounded-none border-2 border-[#0F201D] bg-white text-xs font-mono resize-none shadow-none focus-visible:ring-0 focus-visible:border-[#0F201D]"
                        disabled={isSubmitting}
                    />
                </div>

                {/* Warning Notice for Delete */}
                {isDelete && (
                    <div className="flex items-center gap-2 border border-[#C93B2B] bg-[#FFF3F3] p-2 text-xs text-[#C93B2B] font-mono">
                        <AlertTriangle className="size-4 shrink-0" />
                        <span>
                            This action cannot be undone. Record will be purged
                            from database.
                        </span>
                    </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end gap-2.5 pt-2 border-t-2 border-[#0F201D]/10">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="h-9 rounded-none border-2 border-[#0F201D] font-mono text-xs font-bold">
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        disabled={!isValid || isSubmitting}
                        className={`h-9 rounded-none border-2 border-[#0F201D] font-mono text-xs font-bold shadow-[2px_2px_0px_0px_#0F201D] cursor-pointer ${isDelete
                                ? "bg-[#FAC9C2] text-[#0F201D] hover:bg-[#FF8080]"
                                : "bg-[#0F201D] text-white hover:bg-[#1A332F]"
                            }`}>
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                                Processing...
                            </>
                        ) : isDelete ? (
                            "Confirm Permanent Delete"
                        ) : (
                            "Confirm & Send Feedback"
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}

export default function ModerationReasonDialog({
    isOpen,
    onOpenChange,
    mode,
    productName = "this product",
    isSubmitting,
    onConfirm,
}: ModerationReasonDialogProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-xs"
                onClick={() => !isSubmitting && onOpenChange(false)}
                aria-hidden="true"
            />

            <ModerationReasonForm
                key={`${mode}-${productName}`}
                mode={mode}
                productName={productName}
                isSubmitting={isSubmitting}
                onClose={() => onOpenChange(false)}
                onConfirm={onConfirm}
            />
        </div>
    );
}
