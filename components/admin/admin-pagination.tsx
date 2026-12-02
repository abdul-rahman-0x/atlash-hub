"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { ProductType } from "@/types";
import { Button } from "@/components/ui/button";
import AdminProductCard from "./admin-product-card";
import { getAdminDashboardData } from "@/lib/admin/admin-actions";

interface AdminPaginationProps {
    initialItems: ProductType[];
    initialNextCursor: string | null;
    initialHasMore: boolean;
    tab: "pending" | "history";
}

export default function AdminPagination({
    initialItems,
    initialNextCursor,
    initialHasMore,
    tab,
}: AdminPaginationProps) {
    // Stores previous initialItems to synchronize when server actions revalidate
    const [prevInitialItems, setPrevInitialItems] = useState(initialItems);
    const [extraItems, setExtraItems] = useState<ProductType[]>([]);
    const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor);
    const [hasMore, setHasMore] = useState<boolean>(initialHasMore);
    const [isPending, startTransition] = useTransition();

    // Adjust state during render when server revalidates (replaces anti-pattern of setState in useEffect)
    if (initialItems !== prevInitialItems) {
        setPrevInitialItems(initialItems);
        setExtraItems([]);
        setNextCursor(initialNextCursor);
        setHasMore(initialHasMore);
    }

    // Combine server-provided base batch with user-appended cursor batches
    const items = [...initialItems, ...extraItems];

    const handleLoadMore = () => {
        if (!nextCursor || isPending) return;

        startTransition(async () => {
            const res = await getAdminDashboardData({
                tab,
                cursor: nextCursor,
                limit: 20,
            });

            setExtraItems((prev) => [...prev, ...res.items]);
            setNextCursor(res.nextCursor);
            setHasMore(res.hasMore);
        });
    };

    return (
        <div className="space-y-4">
            {items.map((product) => (
                <AdminProductCard key={product.id} product={product} />
            ))}

            {hasMore && (
                <div className="pt-6 flex justify-center">
                    <Button
                        variant="outline"
                        onClick={handleLoadMore}
                        disabled={isPending}
                        className="h-10 px-6 rounded-none border-2 border-[#0F201D] bg-white font-mono text-xs font-bold uppercase tracking-wider text-[#0F201D] shadow-[3px_3px_0px_0px_#0F201D] hover:bg-[#FAF9F6] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_#0F201D] transition-all cursor-pointer">
                        {isPending ? (
                            <>
                                <Loader2 className="mr-2 size-4 animate-spin" />
                                Loading next batch...
                            </>
                        ) : (
                            "Load More Submissions ↓"
                        )}
                    </Button>
                </div>
            )}
        </div>
    );
}
