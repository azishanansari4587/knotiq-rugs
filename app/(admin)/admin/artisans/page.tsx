import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getArtisans } from "@/actions/artisan";
import { Button } from "@/components/ui/button";
import { Plus, UserCheck, MapPin, Award, Edit, Eye, Sparkles } from "lucide-react";
import DeleteArtisanButton from "@/components/admin/DeleteArtisanButton";

export const revalidate = 0;

export default async function ArtisansAdminPage() {
  const artisans = await getArtisans();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <UserCheck className="w-7 h-7 text-amber-500" />
            Master Artisans & Weavers
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
            Manage craftspeople profiles displayed on rug details and storefront directory to build authenticity & trust.
          </p>
        </div>

        <Link href="/admin/artisans/new">
          <Button className="bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Master Artisan
          </Button>
        </Link>
      </div>

      {/* Artisans Grid / Table */}
      {artisans.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800">
          <UserCheck className="w-12 h-12 text-stone-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-stone-800 dark:text-stone-200">No Artisans Found</h3>
          <p className="text-sm text-stone-500 max-w-sm mx-auto mt-1 mb-4">
            Start by adding master artisans to showcase the heritage behind your rugs.
          </p>
          <Link href="/admin/artisans/new">
            <Button className="bg-amber-600 hover:bg-amber-700 text-white">Add First Artisan</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {artisans.map((artisan) => (
            <div
              key={artisan.id}
              className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between"
            >
              <div>
                {/* Top Badge & Status */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      artisan.isActive
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400"
                    }`}
                  >
                    {artisan.isActive ? "Active" : "Inactive"}
                  </span>
                  <span className="text-xs text-stone-500 font-medium bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-full">
                    {artisan.productCount} {artisan.productCount === 1 ? "Rug" : "Rugs"} Assigned
                  </span>
                </div>

                {/* Profile Header */}
                <div className="flex items-start gap-4 mb-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-amber-500/40 bg-stone-100 dark:bg-stone-800">
                    {artisan.imageUrl ? (
                      <Image
                        src={artisan.imageUrl}
                        alt={artisan.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-amber-600 font-bold text-xl">
                        {artisan.name.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 truncate">
                      {artisan.name}
                    </h3>
                    <p className="text-xs font-medium text-amber-600 dark:text-amber-400 truncate">
                      {artisan.title || "Master Weaver"}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-stone-400 mt-2">
                      <span className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-500" />
                        {artisan.experience}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        {artisan.location}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bio preview */}
                {artisan.bio && (
                  <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 italic mb-4 bg-stone-50 dark:bg-stone-800/50 p-2.5 rounded-xl border border-stone-100 dark:border-stone-800">
                    &ldquo;{artisan.bio}&rdquo;
                  </p>
                )}
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-stone-100 dark:border-stone-800 mt-2">
                <Link
                  href={`/artisans/${artisan.slug}`}
                  target="_blank"
                  className="text-xs font-medium text-stone-500 hover:text-amber-600 flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" /> View Public Page
                </Link>

                <div className="flex items-center gap-2">
                  <Link href={`/admin/artisans/${artisan.id}/edit`}>
                    <Button variant="outline" size="sm" className="h-8 text-xs">
                      <Edit className="w-3.5 h-3.5 mr-1" /> Edit
                    </Button>
                  </Link>
                  <DeleteArtisanButton id={artisan.id} name={artisan.name} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
