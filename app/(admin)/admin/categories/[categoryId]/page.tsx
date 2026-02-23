// import { db } from "@/lib/db";
// import CategoryForm from "@/components/admin/CategoryForm";
// import { notFound } from "next/navigation";

// interface CategoryPageProps {
//     params: {
//         categoryId: string;
//     };
// }

// export default async function CategoryPage({ params }: CategoryPageProps) {
//     // Await params if necessary? In Next 14/15 it might be async, but usually in 14 it's direct props in server component, or awaited if using latest canary.
//     // Standard Next 14 App Router params are objects.

//     const category = await db.category.findUnique({
//         where: {
//             id: params.categoryId,
//         },
//     });

//     if (!category) {
//         notFound();
//     }

//     return (
//         <div className="flex-col">
//             <div className="flex-1 space-y-4 p-8 pt-6">
//                 <CategoryForm initialData={category} />
//             </div>
//         </div>
//     );
// }

import { db } from "@/lib/db";
import CategoryForm from "@/components/admin/CategoryForm";

interface CategoryPageProps {
  params: Promise<{
    categoryId: string;
  }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  // 1. Params ko Await karna zaroori hai (Next.js 15 fix)
  const resolvedParams = await params;

  // 2. Agar "new" hai, toh database call mat karo (Create Mode)
  const isNew = resolvedParams.categoryId === "new";

  let category = null;

  // 3. Agar Edit mode hai, tabhi DB se data mango
  if (!isNew) {
    category = await db.category.findUnique({
      where: {
        id: resolvedParams.categoryId,
      },
    });
  }

  return (
    <div className="flex-col">
      <div className="flex-1 space-y-4 p-8 pt-6">
        <CategoryForm initialData={category} />
      </div>
    </div>
  );
}
