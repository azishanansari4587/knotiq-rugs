export default function ProductLoading() {
    return (
        <div className="min-h-screen bg-white">
            {/* Breadcrumb Skeleton */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="h-4 bg-stone-200 rounded w-64 animate-pulse"></div>
            </div>

            {/* Product View Skeleton */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Image Gallery Skeleton */}
                    <div className="space-y-4">
                        <div className="aspect-square bg-stone-200 rounded-lg animate-pulse"></div>
                        <div className="grid grid-cols-4 gap-4">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="aspect-square bg-stone-200 rounded-md animate-pulse"></div>
                            ))}
                        </div>
                    </div>

                    {/* Product Info Skeleton */}
                    <div className="space-y-6">
                        <h1 className="h-8 bg-stone-200 rounded w-3/4 animate-pulse">
                            <span className="sr-only">Handcrafted Artisan Rug | Knotiq Rugs</span>
                        </h1>
                        <div className="h-6 bg-stone-200 rounded w-1/4 animate-pulse"></div>
                        <div className="space-y-2">
                            <div className="h-4 bg-stone-200 rounded animate-pulse"></div>
                            <div className="h-4 bg-stone-200 rounded w-5/6 animate-pulse"></div>
                            <div className="h-4 bg-stone-200 rounded w-4/6 animate-pulse"></div>
                        </div>
                        <div className="h-12 bg-stone-200 rounded animate-pulse"></div>
                        <div className="h-12 bg-stone-200 rounded animate-pulse"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
