"use client";

import React, { useOptimistic, useTransition, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { upvoteProductAction } from "@/lib/products/product-actions";
import { cn } from "@/lib/utils";
import { Loader2, ArrowBigUpDash } from "lucide-react";

const compactVoteFormatter = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
});

const exactVoteFormatter = new Intl.NumberFormat("en-US");

interface VotingButtonsProps {
    hasVoted: boolean;
    voteCount: number;
    productId: number;
    isAuthenticated?: boolean;
}

export default function VotingButtons({
    hasVoted: initialHasVoted,
    voteCount: initialVoteCount,
    productId,
    isAuthenticated,
}: VotingButtonsProps) {
    const router = useRouter();
    const pathname = usePathname();
    const [isPending, startTransition] = useTransition();
    const { data: session, isPending: isSessionPending } =
        authClient.useSession();

    const isKnownUnauthenticated =
        isAuthenticated === false ||
        (isAuthenticated === undefined &&
            !isSessionPending &&
            !session?.user?.id);

    const effectiveIsAuthenticated =
        isAuthenticated === true || Boolean(session?.user?.id);

    // Bridges the gap between action completion and router.refresh() delivering fresh RSC props,
    // while automatically yielding to updated server props without needing useEffect.
    const [localDelta, setLocalDelta] = useState<{
        voted: boolean;
        delta: 0 | 1;
    } | null>(null);

    const hasVotedFromProps = isKnownUnauthenticated ? false : initialHasVoted;
    const baseHasVoted = hasVotedFromProps || (localDelta?.voted ?? false);
    const baseVoteCount =
        localDelta && !hasVotedFromProps
            ? initialVoteCount + localDelta.delta
            : initialVoteCount;

    const [optimisticState, addOptimisticVote] = useOptimistic(
        {
            hasVoted: baseHasVoted,
            voteCount: baseVoteCount,
        },
        (state, nextHasVoted: boolean) => ({
            hasVoted: nextHasVoted,
            voteCount:
                nextHasVoted && !state.hasVoted
                    ? state.voteCount + 1
                    : state.voteCount,
        }),
    );

    const formattedCompactCount = compactVoteFormatter.format(
        optimisticState.voteCount,
    );
    const formattedExactCount = `${exactVoteFormatter.format(optimisticState.voteCount)} ${optimisticState.voteCount === 1 ? "vote" : "votes"
        }`;

    const showSignInToast = () => {
        toast.error("Sign in required", {
            description: "You must be signed in to upvote tools.",
            action: {
                label: "Sign In",
                onClick: () =>
                    router.push(
                        `/sign-in?callbackUrl=${encodeURIComponent(pathname)}`,
                    ),
            },
        });
    };

    const handleVote = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (isKnownUnauthenticated) {
            showSignInToast();
            return;
        }

        if (optimisticState.hasVoted || isPending) return;

        startTransition(async () => {
            addOptimisticVote(true);
            try {
                const result = await upvoteProductAction(productId);
                if (result && "success" in result && !result.success) {
                    if (result.errors?.auth) {
                        showSignInToast();
                        return;
                    }
                    if (result.errors?.vote) {
                        setLocalDelta({ voted: true, delta: 0 });
                        router.refresh();
                    }
                    toast.error("Vote failed", {
                        description:
                            result.message ||
                            "Could not record your vote. Please try again.",
                    });
                    return;
                }

                setLocalDelta({ voted: true, delta: 1 });
                router.refresh();
            } catch {
                toast.error("Vote failed", {
                    description: "Could not record your vote. Please try again.",
                });
            }
        });
    };

    return (
        <button
            type="button"
            onClick={handleVote}
            disabled={optimisticState.hasVoted || isPending}
            title={
                isKnownUnauthenticated ||
                    (!effectiveIsAuthenticated && !isSessionPending)
                    ? `Sign in to upvote (${formattedExactCount})`
                    : optimisticState.hasVoted
                        ? `You already upvoted this tool (${formattedExactCount})`
                        : `Upvote this tool (${formattedExactCount})`
            }
            className={cn(
                "flex items-center gap-1.5 border-2 px-3 py-1.5 rounded-md font-mono text-xs font-black uppercase transition-all select-none h-9 shrink-0",
                optimisticState.hasVoted
                    ? "bg-[#E97B77] text-[#0F201D] border-foreground shadow-none translate-x-0.5 translate-y-0.5"
                    : "bg-white text-[#0F201D] border-foreground shadow-[2px_2px_0px_0px_#000] hover:translate-x-px hover:translate-y-px hover:shadow-[1px_1px_0px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none cursor-pointer",
            )}>
            {isPending ? (
                <Loader2 className="size-4 animate-spin shrink-0" />
            ) : optimisticState.hasVoted ? (
                <ArrowBigUpDash className="size-4 shrink-0 stroke-[2.5px] fill-current" />
            ) : (
                <ArrowBigUpDash className="size-4 shrink-0 stroke-[2.5px] transition-transform group-hover:-translate-y-0.5" />
            )}
            <span className="tabular-nums leading-none">
                {formattedCompactCount}
            </span>
        </button>
    );
}
