/* eslint-disable @typescript-eslint/no-explicit-any */
"use strict";
"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import { Trash, Plus, X } from "lucide-react";
import { toast } from "react-hot-toast";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import ImageUpload from "@/components/ui/image-upload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { createProduct, updateProduct } from "@/actions/product";
import { ProductFormValues, productFormSchema } from "@/schemas/product";

// Types needed for props
interface ProductFormProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData: any | null;
  categories: { id: string; name: string }[];
  collections: { id: string; name: string }[];
}

export default function ProductForm({
  initialData,
  categories,
  collections,
}: ProductFormProps) {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const title = initialData ? "Edit Product" : "Create Product";
  const description = initialData
    ? "Edit product details."
    : "Add a new product to your store.";
  const action = initialData ? "Save changes" : "Create";

  // Reconstruct Groups from flat data if editing
  const getInitialGroups = () => {
    if (!initialData) return [];

    // If we have saved 'options' JSON with a known structure, we could use that.
    // But better to reconstruct from the source of truth (variants/images) to be safe.

    const groups: ProductFormValues["variantGroups"] = [];
    const processedColors: string[] = [];

    // 1. Group Variants by Color
    // initialData.variants: { color, size, price, stock, sku }[]
    // initialData.images: { url, color }[]

    initialData.variants.forEach((v: any) => {
      const color = v.color;
      if (!processedColors.includes(color)) {
        processedColors.push(color);

        // Find all variants for this color
        const colorVariants = initialData.variants.filter(
          (item: any) => item.color === color,
        );

        // Find all images for this color
        const colorImages = initialData.images
          .filter((img: any) => img.color === color)
          .map((img: any) => img.url);

        groups.push({
          color: color,
          images: colorImages,
          variants: colorVariants.map((cv: any) => ({
            size: cv.size,
            shape: cv.shape || "",
            price: parseFloat(cv.price),
            stock: cv.stock,
            fulfillmentType: cv.fulfillmentType || "Ready to ship",
            deliveryProcess: cv.deliveryProcess || "",
            sku: cv.sku,
          })),
        });
      }
    });

    // Handle images that might have generic color or no variants?
    // For this strict logic, we assume user follows the grouped flow.

    return groups;
  };

  const defaultValues: ProductFormValues = initialData
    ? {
      ...initialData,
      basePrice: parseFloat(String(initialData.basePrice)),
      collectionId: initialData.collectionId || "none",
      fulfillmentType: initialData.fulfillmentType || "Ready to ship",
      deliveryProcess: initialData.deliveryProcess || "",
      careInstructions: initialData.careInstructions || "",
      shippingReturns: initialData.shippingReturns || "",
      variantGroups: getInitialGroups(),
      specs: initialData.specs || [],
      // Clear legacy fields to satisfy type but we won't use them in form inputs directly
      images: [],
      variants: [],
    }
    : {
      name: "",
      description: "",
      basePrice: 0,
      categoryId: "",
      collectionId: "none",
      isFeatured: false,
      isArchived: false,
      fulfillmentType: "Ready to ship",
      deliveryProcess: "",
      careInstructions: "",
      shippingReturns: "",
      variantGroups: [],
      specs: [],
      images: [],
      variants: [],
    };

  const form = useForm<ProductFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(productFormSchema) as any,
    defaultValues,
  });

  // Main Field Array for Groups
  const {
    fields: groupFields,
    append: appendGroup,
    remove: removeGroup,
  } = useFieldArray({
    control: form.control,
    name: "variantGroups",
  });

  const {
    fields: specFields,
    append: appendSpec,
    remove: removeSpec,
  } = useFieldArray({
    control: form.control,
    name: "specs",
  });

  const onSubmit = async (data: ProductFormValues) => {
    try {
      setLoading(true);

      // Payload mapping handled by Zod for structure, but we need to fix generic fields
      const payload = {
        ...data,
        collectionId: data.collectionId === "none" ? null : data.collectionId,
        careInstructions: data.careInstructions || null,
        shippingReturns: data.shippingReturns || null,
        // Ensure specs is array
        specs: data.specs || [],
      };

      // Call Server Actions
      // Note: The actions/product.ts expects the types defined there.
      // We pass the "Grouped" data directly now.

      if (initialData) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await updateProduct(initialData.id, payload as any);
        toast.success("Product updated.");
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await createProduct(payload as any);
        toast.success("Product created.");
      }
      router.refresh();
      router.push("/admin/products");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {initialData && (
          <Button
            disabled={loading}
            variant="destructive"
            size="sm"
            onClick={() => toast.error("Delete functionality here")}
          >
            <Trash className="h-4 w-4" />
          </Button>
        )}
      </div>
      <Separator className="my-4" />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* 1. Basic Info */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="col-span-1 lg:col-span-2 space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Name</FormLabel>
                    <FormControl>
                      <Input
                        disabled={loading}
                        placeholder="Product Name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        disabled={loading}
                        placeholder="Description of the product"
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="careInstructions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Care & Maintenance</FormLabel>
                    <FormControl>
                      <Textarea
                        disabled={loading}
                        placeholder={"• Professional cleaning recommended for deep stains\n• Vacuum regularly without beater bar to maintain texture\n• Blot spills immediately with a clean, dry cloth\n• Rotate rug periodically to ensure even wear\n• Keep away from direct sunlight to prevent fading"}
                        className="min-h-[110px]"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormDescription className="text-xs text-muted-foreground">
                      Custom care guidelines for this rug. If left blank, standard care instructions will be displayed.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="shippingReturns"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shipping & Returns</FormLabel>
                    <FormControl>
                      <Textarea
                        disabled={loading}
                        placeholder={"• Free express shipping on domestic orders\n• Dispatched within 3-5 business days for ready stock\n• 7-day hassle-free return policy for unused items\n• Custom-made sizes are final sale and non-returnable"}
                        className="min-h-[110px]"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormDescription className="text-xs text-muted-foreground">
                      Custom shipping timelines and return policies. If left blank, default store policy will be displayed.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="basePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Base Price (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" disabled={loading} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Category</FormLabel>
                      <Select
                        disabled={loading}
                        onValueChange={field.onChange}
                        value={field.value}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
              </div>

              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="collectionId"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Collection</FormLabel>
                      <Select
                        disabled={loading}
                        onValueChange={field.onChange}
                        value={field.value || "none"}
                        defaultValue={field.value || "none"}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Collection" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          {collections.map((collection) => (
                            <SelectItem
                              key={collection.id}
                              value={collection.id}
                            >
                              {collection.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="fulfillmentType"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>When to Make (Default)</FormLabel>
                      <Select
                        disabled={loading}
                        onValueChange={field.onChange}
                        value={field.value || "Ready to ship"}
                        defaultValue={field.value || "Ready to ship"}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Order Type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Ready to ship">Ready to ship</SelectItem>
                          <SelectItem value="Make to order">Make to order</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
              </div>

              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="deliveryProcess"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Delivery Process / Timeline</FormLabel>
                      <FormControl>
                        <Input
                          disabled={loading}
                          placeholder="e.g. Ships in 2-3 days / 4 weeks production"
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <FormField
                  control={form.control}
                  name="isFeatured"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Featured</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isArchived"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Archived</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
              
              </div>

            </div>
          </div>

          <Separator />

          {/* 2. Grouped Variants (The New Logic) */}
          <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
              <h3 className="text-xl font-semibold">
                Product Options & Variants
              </h3>
              <Button
                type="button"
                variant="default"
                onClick={() =>
                  appendGroup({ color: "", images: [], variants: [] })
                }
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Color Group
              </Button>
            </div>

            <div className="space-y-6">
              {groupFields.map((field, index) => (
                <VariantGroupCard
                  key={field.id}
                  index={index}
                  form={form}
                  removeGroup={removeGroup}
                />
              ))}
              {groupFields.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-8 border-2 border-dashed rounded-lg">
                  No options added. Click &quot;Add Color Group&quot; to start.
                </p>
              )}
            </div>
          </div>

          <Separator />

          {/* 3. Specs */}
          <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
              <h3 className="text-lg font-medium">Specifications</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => appendSpec({ name: "", value: "" })}
              >
                <Plus className="mr-2 h-4 w-4" /> Add Spec
              </Button>
            </div>
            <div className="space-y-2">
              {specFields.map((field, index) => (
                <div key={field.id} className="flex flex-col sm:flex-row gap-4 items-start sm:items-center w-full">
                  <FormField
                    control={form.control}
                    name={`specs.${index}.name`}
                    render={({ field }) => (
                      <div className="flex-1 w-full">
                        <Input placeholder="Name (e.g. Material)" {...field} />
                      </div>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`specs.${index}.value`}
                    render={({ field }) => (
                      <div className="flex-1">
                        <Input
                          placeholder="Value (e.g. 100% Wool)"
                          {...field}
                        />
                      </div>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSpec(index)}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <Button disabled={loading} className="w-full" type="submit">
            {action}
          </Button>
        </form>
      </Form>
    </>
  );
}

// Sub-component for clean extraction of complex nested field array logic
function VariantGroupCard({
  index,
  form,
  removeGroup,
}: {
  index: number;
  form: any;
  removeGroup: (i: number) => void;
}) {
  const { control } = form;

  // Nested Field Array only works if component is re-rendered with new control context?
  // Actually, useFieldArray needs 'control' passed down.

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({
    control,
    name: `variantGroups.${index}.variants`,
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gray-50">
        <CardTitle className="text-base font-medium">
          Color Group {index + 1}
        </CardTitle>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => removeGroup(index)}
        >
          <Trash className="h-4 w-4 text-red-500" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        {/* Top: Color & Images */}
        <div className="space-y-4">
          <FormField
            control={control}
            name={`variantGroups.${index}.color`}
            render={({ field }) => (
              <FormItem className="max-w-md">
                <FormLabel>Color Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Navy Blue" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={`variantGroups.${index}.images`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Images for this Color</FormLabel>
                <FormControl>
                  <ImageUpload
                    value={field.value || []}
                    disabled={false}
                    // 👇 CHANGE 1: Ab component khud puri list bhejta hai, toh bas update kar do
                    // onChange={(newValues) => field.onChange(newValues)}
                    // // 👇 CHANGE 2: Delete Logic (Filter out the removed URL)
                    // onRemove={(urlToRemove) =>
                    //   field.onChange(
                    //     (field.value || []).filter(
                    //       (currentUrl: string) => currentUrl !== urlToRemove,
                    //     ),
                    //   )
                    // }
                    // ✅ FIX: Hum field.value (stale) use nahi karenge.
                    // Hum form.getValues() (fresh) use karenge.
                    onChange={(newUrl) => {
                      const currentImages =
                        form.getValues(`variantGroups.${index}.images`) || [];
                      field.onChange([...currentImages, newUrl]);
                    }}
                    onRemove={(urlToRemove) => {
                      const currentImages =
                        form.getValues(`variantGroups.${index}.images`) || [];
                      field.onChange(
                        currentImages.filter(
                          (url: string) => url !== urlToRemove,
                        ),
                      );
                    }}
                    onReorder={(newOrder) => {
                      field.onChange(newOrder);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Downside: Sizes Matrix */}
        <div className="pt-4 border-t space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <FormLabel className="text-base font-semibold">Sizes & Stock</FormLabel>
            <Button
              type="button"
              variant="outline"
              size="sm"
                onClick={() =>
                  appendVariant({
                    size: "",
                    shape: "",
                    price: 0,
                    stock: 0,
                    fulfillmentType: form.getValues("fulfillmentType") || "Ready to ship",
                    deliveryProcess: form.getValues("deliveryProcess") || "",
                  })
                }
              >
                <Plus className="mr-2 h-3 w-3" /> Add Size
              </Button>
            </div>
            <div className="border rounded-md overflow-hidden overflow-x-auto w-full">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Size</TableHead>
                    <TableHead>Shape</TableHead>
                    <TableHead className="min-w-[70px]">Price</TableHead>
                    <TableHead className="min-w-[50px]">Stock</TableHead>
                    <TableHead className="min-w-[120px]">When to Make</TableHead>
                    <TableHead className="min-w-[100px]">Process</TableHead>
                    <TableHead className="w-[40px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {variantFields.map((vField, vIndex) => (
                    <TableRow key={vField.id}>
                      <TableCell className="p-2">
                        <FormField
                          control={control}
                          name={`variantGroups.${index}.variants.${vIndex}.size`}
                          render={({ field }) => (
                            <Input
                              {...field}
                              placeholder="Size (e.g. 8x10 ft)"
                              className="h-8"
                            />
                          )}
                        />
                      </TableCell>
                      <TableCell className="p-2">
                        <FormField
                          control={control}
                          name={`variantGroups.${index}.variants.${vIndex}.shape`}
                          render={({ field }) => (
                            <Input
                              {...field}
                              placeholder="Shape (e.g. Rectangular)"
                              className="h-8"
                            />
                          )}
                        />
                      </TableCell>
                      <TableCell className="p-2 min-w-[70px]">
                        <FormField
                          control={control}
                          name={`variantGroups.${index}.variants.${vIndex}.price`}
                          render={({ field }) => (
                            <Input
                              {...field}
                              type="number"
                              placeholder="Price"
                              className="h-8"
                            />
                          )}
                        />
                      </TableCell>
                      <TableCell className="p-2 min-w-[50px]">
                        <FormField
                          control={control}
                          name={`variantGroups.${index}.variants.${vIndex}.stock`}
                          render={({ field }) => (
                            <Input
                              {...field}
                              type="number"
                              placeholder="Stock"
                              className="h-8"
                            />
                          )}
                        />
                      </TableCell>
                      <TableCell className="p-2 min-w-[120px]">
                        <FormField
                          control={control}
                          name={`variantGroups.${index}.variants.${vIndex}.fulfillmentType`}
                          render={({ field }) => (
                            <Select
                              onValueChange={field.onChange}
                              value={field.value || "Ready to ship"}
                              defaultValue={field.value || "Ready to ship"}
                            >
                              <FormControl>
                                <SelectTrigger className="h-8 text-xs">
                                  <SelectValue placeholder="When to Make" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Ready to ship">Ready to ship</SelectItem>
                                <SelectItem value="Make to order">Make to order</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </TableCell>
                      <TableCell className="p-2 min-w-[100px]">
                        <FormField
                          control={control}
                          name={`variantGroups.${index}.variants.${vIndex}.deliveryProcess`}
                          render={({ field }) => (
                            <Input
                              {...field}
                              placeholder="Delivery Process (e.g. 2-3 Days)"
                              className="h-8 text-xs"
                              value={field.value || ""}
                            />
                          )}
                        />
                      </TableCell>
                      <TableCell className="p-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => removeVariant(vIndex)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
      </CardContent>
    </Card>
  );
}
