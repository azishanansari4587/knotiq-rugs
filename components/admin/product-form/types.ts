export type ProductImageType =
  | "hero"
  | "room scene"
  | "texture"
  | "backing"
  | "scale";

export interface ProductImageItem {
  url: string;
  altText?: string | null;
  isMain?: boolean;
  type?: ProductImageType | string;
  color?: string | null;
}

export type ProductFormSectionId =
  | "basics"
  | "media"
  | "pricing"
  | "specifications"
  | "content"
  | "seo"
  | "marketplaces";

export interface SectionMeta {
  id: ProductFormSectionId;
  label: string;
  description: string;
}

export const PRODUCT_FORM_SECTIONS: SectionMeta[] = [
  { id: "basics", label: "Basics", description: "Identity, categorization, and store status" },
  { id: "media", label: "Media", description: "Gallery, alt text, room scenes, and primary image" },
  { id: "pricing", label: "Pricing & Variants", description: "Color groups, sizes, stock, and fulfillment" },
  { id: "specifications", label: "Specifications", description: "Material, weave, pile height, and technical specs" },
  { id: "content", label: "Content", description: "Description, care guidelines, and shipping policies" },
  { id: "seo", label: "SEO & URL", description: "Search snippet, live counters, and 301 slug protection" },
  { id: "marketplaces", label: "Marketplaces", description: "Tags, FAQ schema, and external listings" },
];
