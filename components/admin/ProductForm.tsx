/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { sortVariantsBySize } from "@/lib/rug-sizes";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { createProduct, updateProduct, deleteProduct } from "@/actions/product";
import { ProductFormValues, productFormSchema } from "@/schemas/product";
import { normalizeAvailableShapes } from "@/lib/rug-sizes";
import { priceKindOf, PRICE_LISTS } from "@/lib/hand-tufted-price-list";
import { applyTuftedToForm } from "./product-form/handTuftedAutofill";

// Modular section components
import { SectionNav } from "./product-form/SectionNav";
import { DataQualityWarnings } from "./product-form/DataQualityWarnings";
import { StickySaveBar } from "./product-form/StickySaveBar";
import { ProductBasicsSection } from "./product-form/sections/ProductBasicsSection";
import { ProductMediaSection } from "./product-form/sections/ProductMediaSection";
import { ProductSpecificationsSection } from "./product-form/sections/ProductSpecificationsSection";
import { ProductPricingSection } from "./product-form/sections/ProductPricingSection";
import { ProductContentSection } from "./product-form/sections/ProductContentSection";
import { ProductSeoSection } from "./product-form/sections/ProductSeoSection";
import { ProductMarketplacesSection } from "./product-form/sections/ProductMarketplacesSection";
import { ProductFormSectionId } from "./product-form/types";

interface ProductFormProps {
  initialData: any | null;
  categories: { id: string; name: string }[];
  collections: { id: string; name: string }[];
  /** Product number of a new product, used for SKUs like AOMR-101. */
  nextSerial?: number;
  /** "Duplicate": a copy of an existing product used to pre-fill the create form. */
  copyFrom?: any | null;
}

export default function ProductForm({
  initialData,
  categories,
  collections,
  nextSerial,
  copyFrom,
}: ProductFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<ProductFormSectionId>("basics");

  const title = initialData ? "Edit Product" : "Create Product";
  const description = initialData
    ? `Managing configuration for "${initialData.name}".`
    : copyFrom
    ? `Copy of "${String(copyFrom.name).replace(/ \(Copy\)$/, "")}". Change the name and photos, then create it.`
    : "Add a handcrafted luxury rug with complete imagery, variants, and SEO.";
  const actionLabel = initialData ? "Save changes" : "Create Product";

  // Edit: the saved product. Duplicate: a copy of one. New: neither.
  const source = initialData ?? copyFrom;

  // Reconstruct Groups from DB data if editing
  const getInitialGroups = () => {
    if (!source) {
      return [
        {
          color: "Natural",
          images: [],
          variants: [
            {
              size: "5x8 ft",
              shape: "Rectangle",
              price: 0,
              stock: 0,
              fulfillmentType: "Ready to ship",
              deliveryProcess: "",
              sku: "",
            },
          ],
        },
      ];
    }

    const groups: ProductFormValues["variantGroups"] = [];
    const processedColors: string[] = [];

    (source.variants || []).forEach((v: any) => {
      const color = v.color || "Default";
      if (!processedColors.includes(color)) {
        processedColors.push(color);

        const colorVariants = (source.variants || []).filter(
          (item: any) => item.color === color
        );

        const colorImages = (source.images || [])
          .filter((img: any) => img.color === color)
          .map((img: any, idx: number) => ({
            url: typeof img === "string" ? img : img.url,
            altText: typeof img === "object" ? (img.altText || "") : "",
            isMain: typeof img === "object" ? Boolean(img.isMain) : idx === 0,
            type: typeof img === "object" && img.type ? img.type : (idx === 0 ? "hero" : "room scene"),
            color,
          }));

        groups.push({
          color,
          images: colorImages,
          variants: sortVariantsBySize(colorVariants).map((cv: any) => ({
            size: cv.size,
            shape: cv.shape || "",
            price: parseFloat(cv.price || 0),
            stock: Number(cv.stock || 0),
            fulfillmentType: cv.fulfillmentType || "Ready to ship",
            deliveryProcess: cv.deliveryProcess || "",
            sku: cv.sku || "",
          })),
        });
      }
    });

    if (groups.length === 0 && Array.isArray(source.images) && source.images.length > 0) {
      groups.push({
        color: "Default",
        images: source.images.map((img: any, idx: number) => ({
          url: typeof img === "string" ? img : img.url,
          altText: typeof img === "object" ? (img.altText || "") : "",
          isMain: typeof img === "object" ? Boolean(img.isMain) : idx === 0,
          type: typeof img === "object" && img.type ? img.type : (idx === 0 ? "hero" : "room scene"),
          color: "Default",
        })),
        variants: [
          {
            size: "5x8 ft",
            shape: "Rectangle",
            price: parseFloat(String(source.basePrice || 0)),
            stock: 1,
            fulfillmentType: source.fulfillmentType || "Ready to ship",
            deliveryProcess: source.deliveryProcess || "",
            sku: "",
          },
        ],
      });
    }

    return groups;
  };

  const defaultValues: ProductFormValues = source
    ? {
        ...source,
        isNewArrival: Boolean(source.isNewArrival),
        isFeatured: Boolean(source.isFeatured),
        isArchived: Boolean(source.isArchived),
        basePrice: parseFloat(String(source.basePrice || 0)),
        collectionId: source.collectionId || "none",
        fulfillmentType: source.fulfillmentType || "Ready to ship",
        deliveryProcess: source.deliveryProcess || "",
        careInstructions: source.careInstructions || "",
        shippingReturns: source.shippingReturns || "",
        metaTitle: source.metaTitle || "",
        metaDesc: source.metaDesc || "",
        canonicalUrl: source.canonicalUrl || "",
        noindex: Boolean(source.noindex),
        material: source.material || "",
        construction: source.construction || "",
        pileHeight: source.pileHeight || "",
        backing: source.backing || "",
        tags: Array.isArray(source.tags)
          ? source.tags.join(", ")
          : typeof source.tags === "string"
          ? source.tags
          : "",
        faq: source.faq
          ? typeof source.faq === "string"
            ? source.faq
            : JSON.stringify(source.faq, null, 2)
          : "",
        externalListings: source.externalListings
          ? typeof source.externalListings === "string"
            ? source.externalListings
            : JSON.stringify(source.externalListings, null, 2)
          : "",
        variantGroups: getInitialGroups(),
        availableShapes: normalizeAvailableShapes((source as any)?.availableShapes),
        specs: source.specs || [],
        images: [],
      }
    : {
        name: "",
        description: "",
        availableShapes: ["Rectangle", "Round", "Runner", "Square", "Oval", "Irregular", "Custom"],
        basePrice: 0,
        categoryId: "",
        collectionId: "none",
        isFeatured: false,
        isNewArrival: false,
        isArchived: false,
        fulfillmentType: "Ready to ship",
        deliveryProcess: "",
        careInstructions: "",
        shippingReturns: "",
        metaTitle: "",
        metaDesc: "",
        canonicalUrl: "",
        noindex: false,
        material: "",
        construction: "",
        pileHeight: "",
        backing: "",
        tags: "",
        faq: "",
        externalListings: "",
        variantGroups: [
          {
            color: "Natural",
            images: [],
            variants: [
              {
                size: "5x8 ft",
                shape: "Rectangle",
                price: 0,
                stock: 0,
                fulfillmentType: "Ready to ship",
                deliveryProcess: "",
                sku: "",
              },
            ],
          },
        ],
        specs: [],
        images: [],
      };

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema) as any,
    defaultValues,
  });

  // New hand-tufted / hand-knotted product: category, shapes, production model and name drive construction, sizes, prices and SKUs.
  // Only on user changes of those fields, and never when editing an existing product.
  useEffect(() => {
    if (initialData || copyFrom) return; // a copy keeps its own sizes and prices
    let timer: ReturnType<typeof setTimeout> | undefined;
    const sub = form.watch((_v, { name }) => {
      if (!name || !["categoryId", "availableShapes", "fulfillmentType", "deliveryProcess", "name"].includes(name)) return;
      const category = categories.find((c) => c.id === form.getValues("categoryId"));
      const kind = priceKindOf(category?.name);
      if (!kind) return;
      if (name === "categoryId") form.setValue("construction", kind === "woven" && /loom/i.test(category?.name || "") ? "Hand-Loom" : PRICE_LISTS[kind].construction, { shouldDirty: true });
      clearTimeout(timer);
      // typing the name renumbers SKUs, wait for a pause
      timer = setTimeout(() => applyTuftedToForm(form, "auto", nextSerial, kind, name === "categoryId"), name === "name" ? 400 : 0);
    });
    return () => {
      clearTimeout(timer);
      sub.unsubscribe();
    };
  }, [form, categories, initialData, copyFrom, nextSerial]);

  // Unsaved changes browser prompt
  const isDirty = form.formState.isDirty;
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handleDiscard = () => {
    if (confirm("Are you sure you want to discard all unsaved changes to this product?")) {
      form.reset(defaultValues);
      toast.info("Unsaved changes discarded.");
    }
  };

  const handleDelete = async () => {
    if (!initialData?.id) return;
    try {
      setDeleteLoading(true);
      await deleteProduct(initialData.id);
      toast.success(`Product "${initialData.name}" was deleted.`);
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete product.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const onSubmit = async (data: ProductFormValues) => {
    try {
      setLoading(true);

      const payload = {
        ...data,
        collectionId: data.collectionId === "none" ? null : data.collectionId,
        careInstructions: data.careInstructions || null,
        shippingReturns: data.shippingReturns || null,
        availableShapes: data.availableShapes || ["Rectangle", "Round", "Runner"],
        specs: data.specs || [],
      };

      const result = initialData
        ? await updateProduct(initialData.id, payload as any)
        : await createProduct(payload as any);

      if (result?.error) {
        toast.error(result.error);
        return;
      }

      if (initialData) {
        toast.success(`Product "${data.name}" updated successfully.`);
      } else {
        toast.success(`Product "${data.name}" created successfully.`);
      }

      form.reset(data); // Clear dirty state
      router.refresh();
      router.push("/admin/products");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong while saving the product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2 rounded-lg border border-stone-200 dark:border-stone-800 text-stone-600 hover:text-stone-900 hover:bg-stone-50 transition-colors"
            title="Back to products list"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">{description}</p>
          </div>
        </div>

        {initialData && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                disabled={loading || deleteLoading}
                variant="destructive"
                size="sm"
                className="gap-1.5"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Product Confirmation</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete <strong className="text-stone-900 font-semibold">&quot;{initialData.name}&quot;</strong>?
                  This will permanently remove all associated color variants, imagery, and specifications from the catalog.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  {deleteLoading ? "Deleting..." : `Delete "${initialData.name}"`}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <Separator />

      {/* Form Context */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Section Navigation with Completeness Indicators */}
          <SectionNav
            activeSection={activeSection}
            onSelectSection={(id) => setActiveSection(id)}
            form={form}
          />

          {/* Non-Blocking Data Quality Warnings */}
          <DataQualityWarnings form={form} />

          {/* Section Views */}
          <div className="transition-all duration-200">
            {activeSection === "basics" && (
              <ProductBasicsSection
                form={form}
                categories={categories}
                collections={collections}
                initialData={initialData}
                loading={loading}
              />
            )}

            {activeSection === "media" && (
              <ProductMediaSection form={form} loading={loading} />
            )}

            {activeSection === "pricing" && (
              <ProductPricingSection
                form={form}
                loading={loading}
                skuSerial={initialData ? undefined : nextSerial}
                priceKind={priceKindOf(categories.find((c) => c.id === form.watch("categoryId"))?.name)}
              />
            )}

            {activeSection === "specifications" && (
              <ProductSpecificationsSection form={form} loading={loading} />
            )}

            {activeSection === "content" && (
              <ProductContentSection form={form} loading={loading} />
            )}

            {activeSection === "seo" && (
              <ProductSeoSection
                form={form}
                initialData={initialData}
                loading={loading}
              />
            )}

            {activeSection === "marketplaces" && (
              <ProductMarketplacesSection form={form} loading={loading} />
            )}
          </div>

          {/* Sticky Bottom Save Bar with unsaved changes tracking & keyboard shortcut */}
          <StickySaveBar
            isDirty={isDirty}
            isLoading={loading}
            onDiscard={handleDiscard}
            actionLabel={actionLabel}
            submitButtonId="product-form-submit-btn"
          />
        </form>
      </Form>
    </div>
  );
}
