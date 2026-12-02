"use client";

import { useState } from "react";
import { Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    approveProductAction,
    rejectProductAction,
} from "@/lib/admin/admin-actions";
import { ProductType } from "@/types";

export default function AdminActions({
    status,
    productId,
}: {
    status: string;
    productId: ProductType["id"];
}) {
    const [isApproving, setIsApproving] = useState(false);
    const [isDeclining, setIsDeclining] = useState(false);

    const handleApprove = async () => {
        setIsApproving(true);
        await approveProductAction(productId);
        setIsApproving(false);
    };

    const handleDecline = async () => {
        setIsDeclining(true);
        await rejectProductAction(productId);
        setIsDeclining(false);
    };

    if (status !== "pending") return null;

    return (
        <div className="flex items-center gap-2">
            <Button
                size="sm"
                onClick={handleApprove}
                disabled={isApproving || isDeclining}
                className="h-8 rounded-none border-2 border-[#0F201D] bg-[#D2ECDB] px-3 font-mono text-xs font-bold text-[#0F201D] shadow-[2px_2px_0px_0px_#0F201D] hover:bg-[#B8F5A2] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer">
                {isApproving ? (
                    <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                ) : (
                    <Check className="mr-1.5 size-3.5 stroke-[2.5]" />
                )}
                <span>Approve</span>
            </Button>

            <Button
                size="sm"
                onClick={handleDecline}
                disabled={isApproving || isDeclining}
                className="h-8 rounded-none border-2 border-[#0F201D] bg-[#FAC9C2] px-3 font-mono text-xs font-bold text-[#0F201D] shadow-[2px_2px_0px_0px_#0F201D] hover:bg-[#FF8080] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer">
                {isDeclining ? (
                    <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                ) : (
                    <X className="mr-1.5 size-3.5 stroke-[2.5]" />
                )}
                <span>Decline</span>
            </Button>
        </div>
    );
}
