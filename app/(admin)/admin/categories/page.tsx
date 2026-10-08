import { format } from "date-fns";

import { getCategories } from "@/actions/category";
import { CategoryClient } from "@/components/admin/categories/client";
import { CategoryColumn } from "@/components/admin/categories/columns";

export default async function CategoriesPage() {
    const categories = await getCategories();

    const formattedCategories: CategoryColumn[] = (categories as any[]).map((item: any) => ({
        id: item.id,
        name: item.name,
        slug: item.slug,
        description: item.description || "",
        imageUrl: item.imageUrl || "",
        sortOrder: (item as any).sortOrder ?? 0,
        createdAt: format(item.createdAt, "MMMM do, yyyy"),
    }));

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <CategoryClient data={formattedCategories} />
            </div>
        </div>
    );
}
