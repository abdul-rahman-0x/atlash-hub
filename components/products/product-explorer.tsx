"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import ProductCard from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { getExploreProductsAction } from "@/lib/products/explore-actions";
import {
    SearchLensIcon,
    TrendingVelocityIcon,
    RecentsDialIcon,
} from "./explorer-icons";

type ExploreActionResult = Awaited<ReturnType<typeof getExploreProductsAction>>;

type ExploreProduct = Extract<
    ExploreActionResult,
    { success: true }
>["products"][number];

type ProductExplorerProps = {
    products?: ExploreProduct[];
    hasMore?: boolean;
    nextCursor?: string | null;
};

type SortOption = "trending" | "latest";

export default function ProductExplorer({
    products: initialProducts = [],
    hasMore: initialHasMore = false,
    nextCursor: initialNextCursor = null,
}: ProductExplorerProps) {
    const [products, setProducts] = useState<ExploreProduct[]>(initialProducts);
    const [hasMore, setHasMore] = useState(initialHasMore);
    const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState<SortOption>("trending");
    const [isLoading, setIsLoading] = useState(false);

    const requestId = useRef(0);
    const firstRender = useRef(true);

    const fetchProducts = useCallback(
        async (nextSearch: string, nextSort: SortOption) => {
            const currentRequestId = ++requestId.current;
            setIsLoading(true);

            const result: ExploreActionResult = await getExploreProductsAction({
                cursor: null,
                search: nextSearch,
                sortBy: nextSort,
            });

            if (currentRequestId !== requestId.current) {
                return;
            }

            setIsLoading(false);

            if (!result.success) {
                toast.error(result.message);
                return;
            }

            setProducts(result.products || []);
            setHasMore(result.hasMore || false);
            setNextCursor(result.nextCursor ?? null);
        },
        [],
    );

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }

        const timeout = window.setTimeout(() => {
            void fetchProducts(search, sortBy);
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [search, sortBy, fetchProducts]);

    const handleLoadMore = async () => {
        if (isLoading || !hasMore || !nextCursor) {
            return;
        }

        const currentRequestId = ++requestId.current;
        setIsLoading(true);

        const result: ExploreActionResult = await getExploreProductsAction({
            cursor: nextCursor,
            search,
            sortBy,
        });

        if (currentRequestId !== requestId.current) {
            return;
        }

        setIsLoading(false);

        if (!result.success) {
            toast.error(result.message);
            return;
        }

        setProducts((current) => [...current, ...(result.products || [])]);
        setHasMore(result.hasMore || false);
        setNextCursor(result.nextCursor ?? null);
    };

    const handleSortChange = (nextSort: SortOption) => {
        if (nextSort === sortBy) {
            return;
        }
        setSortBy(nextSort);
    };

    return (
        <div className="space-y-6">
            {/* 1. Tactile Neo-Brutalist Search Bar */}
            <div className="group/search flex h-10 w-full shrink-0 items-stretch border-2 border-[#0F201D] bg-background shadow-[3px_3px_0px_0px_#0F201D] transition-shadow focus-within:shadow-[4px_4px_0px_0px_#0F201D]">
                <div className="flex w-10 shrink-0 select-none items-center justify-center border-r-2 border-[#0F201D] bg-[#0F201D]/[0.05]">
                    <SearchLensIcon className="text-[#0F201D]/70 transition-transform duration-150 group-focus-within/search:scale-110 group-focus-within/search:text-[#0F201D]" />
                </div>

                <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by name, tagline, or tags..."
                    aria-label="Search products"
                    className="h-full min-w-0 flex-1 bg-transparent px-3.5 font-mono text-xs font-semibold text-[#0F201D] outline-none placeholder:text-[#0F201D]/35 placeholder:font-sans"
                />

                {search && (
                    <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Clear search input"
                        className="flex w-10 shrink-0 cursor-pointer items-center justify-center border-l-2 border-[#0F201D] text-[#0F201D]/60 hover:bg-[#FAC9C2] hover:text-[#0F201D] transition-colors">
                        <X className="size-3.5 stroke-[2.5]" />
                    </button>
                )}
            </div>

            {/* 2. Results Meta Bar + Tactile Sort Switcher */}
            <div className="flex flex-col justify-between gap-4 px-1 sm:flex-row sm:items-center">
                <div className="flex shrink-0 items-center gap-2.5">
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0F201D]/50">
                        Showing {products.length}{" "}
                        {products.length === 1 ? "tool" : "tools"}
                    </p>

                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            className="inline-flex items-center gap-1 rounded-none border border-[#0F201D] bg-[#FAC9C2] px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F201D] shadow-[1px_1px_0px_0px_#0F201D] hover:bg-[#ff8e8a] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer">
                            <span>Clear Filter</span>
                            <X className="size-3 stroke-[2.5]" />
                        </button>
                    )}
                </div>

                {/* Neo-Brutalist Sort Segment */}
                <div className="flex h-10 shrink-0 items-stretch self-start border-2 border-[#0F201D] bg-background shadow-[3px_3px_0px_0px_#0F201D] sm:self-auto font-mono text-xs font-bold uppercase tracking-wider">
                    <button
                        type="button"
                        onClick={() => handleSortChange("trending")}
                        disabled={isLoading}
                        className={cn(
                            "group flex items-center gap-2 h-full cursor-pointer select-none border-r-2 border-[#0F201D] px-4 text-[11px] outline-none transition-colors duration-150",
                            sortBy === "trending"
                                ? "bg-[#0F201D] text-[#F7F7F2]"
                                : "bg-background text-[#0F201D]/70 hover:bg-[#0F201D]/[0.04] hover:text-[#0F201D]",
                        )}>
                        <TrendingVelocityIcon active={sortBy === "trending"} />
                        <span>Trending</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleSortChange("latest")}
                        disabled={isLoading}
                        className={cn(
                            "group flex items-center gap-2 h-full cursor-pointer select-none px-4 text-[11px] outline-none transition-colors duration-150",
                            sortBy === "latest"
                                ? "bg-[#0F201D] text-[#F7F7F2]"
                                : "bg-background text-[#0F201D]/70 hover:bg-[#0F201D]/[0.04] hover:text-[#0F201D]",
                        )}>
                        <RecentsDialIcon active={sortBy === "latest"} />
                        <span>Recents</span>
                    </button>
                </div>
            </div>

            {/* 3. Product Grid / Empty State */}
            {isLoading && products.length === 0 ? (
                <div className="flex min-h-60 flex-col items-center justify-center gap-3">
                    <Loader2 className="animate-spin text-[#0F201D]" size={32} />
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#0F201D]/60">
                        Filtering index...
                    </span>
                </div>
            ) : products.length === 0 ? (
                <div className="rounded-none border-2 border-dashed border-[#0F201D]/25 bg-white px-6 py-24 text-center shadow-[3px_3px_0px_0px_#0F201D]/10">
                    <div className="mb-4 inline-flex select-none border-2 border-[#0F201D] bg-[#F7F7F2] p-4 shadow-[2px_2px_0px_0px_#0F201D]">
                        <SearchLensIcon className="size-6 text-[#0F201D]" />
                    </div>

                    <h3 className="font-mono text-base font-bold uppercase tracking-tight text-[#0F201D]">
                        No tools matched your criteria
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#0F201D]/65 font-medium max-w-sm mx-auto">
                        Try searching for a different framework, keyword, or clear your query to view the directory.
                    </p>

                    {search && (
                        <div className="mt-5">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setSearch("")}
                                className="h-9 px-4 rounded-none border-2 border-[#0F201D] bg-[#F7F7F2] font-mono text-xs font-bold uppercase text-[#0F201D] shadow-[2px_2px_0px_0px_#0F201D] hover:bg-[#FAF9F6] hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer">
                                Reset Search Filters
                            </Button>
                        </div>
                    )}
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-2">
                        {products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                hasVoted={product.hasVoted}
                            />
                        ))}
                    </div>

                    {hasMore && nextCursor && (
                        <div className="mt-12 flex justify-center">
                            <Button
                                variant="outline"
                                onClick={handleLoadMore}
                                disabled={isLoading}
                                className="h-11 px-8 rounded-none border-2 border-[#0F201D] bg-white font-mono text-xs font-bold uppercase tracking-wider text-[#0F201D] shadow-[3px_3px_0px_0px_#0F201D] hover:bg-[#FAF9F6] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_#0F201D] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer">
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Loading next tools...
                                    </>
                                ) : (
                                    "Load More Tools ↓"
                                )}
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
