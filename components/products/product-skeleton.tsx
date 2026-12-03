import { Skeleton } from "../ui/skeleton";

interface ProductSkeletonProps {
    itemCount?: number;
    count?: number; // Alias for itemCount
    titleWidth?: string;
    sectionClassName?: string;
    showHeader?: boolean;
}

export function ProductGridSkeleton({
    itemCount = 6,
    count,
}: {
    itemCount?: number;
    count?: number;
}) {
    const totalItems = count ?? itemCount;
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-pulse">
            {Array.from({ length: totalItems }).map((_, index) => (
                <div
                    key={index}
                    className="
                        relative
                        bg-background
                        border-2
                        border-foreground/10
                        rounded-[2rem]
                        p-7
                        min-h-[340px]
                        flex
                        flex-col
                        justify-between
                        shadow-[4px_4px_0px_0px_rgba(0,0,0,0.04)]
                    ">
                    {/* Top Content Row */}
                    <div className="flex items-start justify-between gap-4">
                        <div className="space-y-4 flex-1">
                            <Skeleton className="h-8 w-3/4 rounded-lg bg-foreground/25" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-full rounded-md bg-foreground/10" />
                                <Skeleton className="h-4 w-[85%] rounded-md bg-foreground/10" />
                                <Skeleton className="h-4 w-[65%] rounded-md bg-foreground/10" />
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-2 shrink-0">
                            <div className="h-14 w-14 rounded-xl bg-foreground/10 border-2 border-foreground/10 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.03)]" />
                            <Skeleton className="h-3 w-8 rounded-full bg-foreground/15" />
                        </div>
                    </div>

                    {/* Tags Skeleton */}
                    <div className="flex flex-wrap gap-2 mt-8">
                        <Skeleton className="h-7 w-20 rounded-md bg-foreground/5" />
                        <Skeleton className="h-7 w-24 rounded-md bg-foreground/5" />
                        <Skeleton className="h-7 w-16 rounded-md bg-foreground/5" />
                    </div>

                    {/* Footer Row */}
                    <div className="flex items-center justify-between pt-6 mt-6 border-t-2 border-foreground/10">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-foreground/10 border-2 border-foreground/10" />
                            <div className="space-y-2">
                                <Skeleton className="h-3 w-20 rounded-full bg-foreground/10" />
                                <Skeleton className="h-3 w-28 rounded-full bg-foreground/10" />
                            </div>
                        </div>

                        <div className="h-10 w-24 rounded-lg bg-foreground/5 border-2 border-foreground/10 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.03)]" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function ProductSkeleton({
    itemCount = 6,
    count,
    titleWidth = "w-72",
    sectionClassName = "py-24 bg-background",
    showHeader = true,
}: ProductSkeletonProps) {
    const totalItems = count ?? itemCount;

    if (!showHeader) {
        return <ProductGridSkeleton itemCount={totalItems} />;
    }

    return (
        <section className={`${sectionClassName} animate-pulse`}>
            <div className="wrapper">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
                    <div className="space-y-4">
                        <Skeleton className={`h-11 ${titleWidth} rounded-lg bg-foreground/25`} />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-[320px] rounded-md bg-foreground/10" />
                        </div>
                    </div>
                    <Skeleton className="hidden md:block h-11 w-36 rounded-lg bg-foreground/5 border-2 border-foreground/10 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.04)]" />
                </div>

                <ProductGridSkeleton itemCount={totalItems} />
            </div>
        </section>
    );
}
