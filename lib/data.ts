// ========================================
// COLLECTIONS & PRODUCTS MOCK DATABASE
// ========================================

// Collection Interface
export interface Collection {
    id: string;
    slug: string;
    title: string;
    description: string;
    heroImage: string;
    availableSizes: string[];
}

// Product Interface
export interface Product {
    id: string;
    name: string;
    slug: string;
    price: number;
    image: string;
    hoverImage?: string;
    colors: string[];
    collectionSlug: string;
    category: string;
    shortDesc?: string;
}

// Collections Array
export const COLLECTIONS: Collection[] = [
    {
        id: "1",
        slug: "persian-heritage",
        title: "Persian Heritage Collection",
        description: "Immerse yourself in the timeless elegance of our Persian Heritage Collection. Each rug is a masterpiece, handwoven by skilled artisans using centuries-old techniques passed down through generations. Featuring intricate floral motifs, rich jewel tones, and luxurious silk and wool blends, these rugs are more than floor coverings—they are heirlooms that tell stories of ancient Persia. Perfect for adding sophistication and warmth to any living space, dining room, or study.",
        heroImage: "https://images.unsplash.com/photo-1600166898405-da9535204843?q=80&w=1200&auto=format&fit=crop",
        availableSizes: ["6x9 ft", "8x10 ft", "9x12 ft", "10x14 ft"]
    },
    {
        id: "2",
        slug: "modern-minimalist",
        title: "Modern Minimalist Collection",
        description: "Embrace contemporary design with our Modern Minimalist Collection. These rugs feature clean lines, geometric patterns, and a neutral color palette that seamlessly integrates with modern interiors. Crafted from premium wool and synthetic blends, they offer durability without compromising on style. Ideal for urban apartments, minimalist homes, and professional office spaces, these rugs bring a sense of calm and order to your environment.",
        heroImage: "https://images.unsplash.com/photo-1600166898329-c4c5b0f2c5c5?q=80&w=1200&auto=format&fit=crop",
        availableSizes: ["5x7 ft", "6x9 ft", "8x10 ft", "9x12 ft"]
    },
    {
        id: "3",
        slug: "vintage-moroccan",
        title: "Vintage Moroccan Collection",
        description: "Transport your home to the vibrant souks of Marrakech with our Vintage Moroccan Collection. These rugs showcase bold tribal patterns, asymmetrical designs, and earthy tones that evoke the spirit of Berber culture. Hand-knotted using traditional methods, each piece is unique and full of character. Perfect for bohemian interiors, eclectic living rooms, and spaces that celebrate global artistry and heritage.",
        heroImage: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1200&auto=format&fit=crop",
        availableSizes: ["6x9 ft", "8x10 ft", "9x12 ft"]
    },
    {
        id: "4",
        slug: "luxury-silk",
        title: "Luxury Silk Collection",
        description: "Experience unparalleled opulence with our Luxury Silk Collection. These rugs are woven from the finest silk threads, creating a lustrous sheen and incredibly soft texture. The intricate designs and vibrant colors are enhanced by the natural shimmer of silk, making each rug a true work of art. Ideal for formal living rooms, master bedrooms, and spaces where elegance is paramount.",
        heroImage: "https://images.unsplash.com/photo-1579705904211-12821262d49e?q=80&w=1200&auto=format&fit=crop",
        availableSizes: ["6x9 ft", "8x10 ft", "10x14 ft"]
    }
];

// Products Array (with collectionSlug linking)
export const PRODUCTS: Product[] = [
    // Persian Heritage Collection
    {
        id: "p1",
        name: "Royal Persian Silk",
        slug: "royal-persian-silk",
        price: 129999,
        image: "https://images.unsplash.com/photo-1600166898405-da9535204843?q=80&w=800&auto=format&fit=crop",
        hoverImage: "https://images.unsplash.com/photo-1579705904323-010df0f1aa4c?q=80&w=800&auto=format&fit=crop",
        colors: ["#8B0000", "#DAA520", "#2F4F4F"],
        collectionSlug: "persian-heritage",
        category: "Persian",
        shortDesc: "Handwoven silk Persian rug with intricate floral patterns"
    },
    {
        id: "p2",
        name: "Isfahan Masterpiece",
        slug: "isfahan-masterpiece",
        price: 189999,
        image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?q=80&w=800&auto=format&fit=crop",
        hoverImage: "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?q=80&w=800&auto=format&fit=crop",
        colors: ["#4A0E0E", "#C19A6B", "#1C1C1C"],
        collectionSlug: "persian-heritage",
        category: "Persian",
        shortDesc: "Traditional Isfahan design with medallion center"
    },
    {
        id: "p3",
        name: "Tabriz Garden",
        slug: "tabriz-garden",
        price: 159999,
        image: "https://images.unsplash.com/photo-1600166898405-da9535204843?q=80&w=800&auto=format&fit=crop",
        hoverImage: "https://images.unsplash.com/photo-1579705904211-12821262d49e?q=80&w=800&auto=format&fit=crop",
        colors: ["#556B2F", "#8B4513", "#F5DEB3"],
        collectionSlug: "persian-heritage",
        category: "Persian",
        shortDesc: "Garden-inspired Tabriz rug with nature motifs"
    },

    // Modern Minimalist Collection
    {
        id: "p4",
        name: "Geometric Lines",
        slug: "geometric-lines",
        price: 45999,
        image: "https://images.unsplash.com/photo-1600166898329-c4c5b0f2c5c5?q=80&w=800&auto=format&fit=crop",
        hoverImage: "https://images.unsplash.com/photo-1596167909334-a05285747688?q=80&w=800&auto=format&fit=crop",
        colors: ["#E5E5E5", "#A0A0A0", "#1A1A1A"],
        collectionSlug: "modern-minimalist",
        category: "Modern",
        shortDesc: "Contemporary runner with bold geometric patterns"
    },
    {
        id: "p5",
        name: "Nordic Simplicity",
        slug: "nordic-simplicity",
        price: 52999,
        image: "https://images.unsplash.com/photo-1596167909334-a05285747688?q=80&w=800&auto=format&fit=crop",
        hoverImage: "https://images.unsplash.com/photo-1588625906806-9dc4e50d03b0?q=80&w=800&auto=format&fit=crop",
        colors: ["#F5F5F5", "#D3D3D3"],
        collectionSlug: "modern-minimalist",
        category: "Modern",
        shortDesc: "Scandinavian-inspired minimalist design"
    },
    {
        id: "p6",
        name: "Urban Grid",
        slug: "urban-grid",
        price: 38999,
        image: "https://images.unsplash.com/photo-1600166898329-c4c5b0f2c5c5?q=80&w=800&auto=format&fit=crop",
        hoverImage: "https://images.unsplash.com/photo-1579705904211-12821262d49e?q=80&w=800&auto=format&fit=crop",
        colors: ["#2C2C2C", "#FFFFFF", "#808080"],
        collectionSlug: "modern-minimalist",
        category: "Modern",
        shortDesc: "Grid pattern perfect for modern spaces"
    },

    // Vintage Moroccan Collection
    {
        id: "p7",
        name: "Berber Tribal",
        slug: "berber-tribal",
        price: 84999,
        image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=800&auto=format&fit=crop",
        hoverImage: "https://images.unsplash.com/photo-1534882194950-8488829623d3?q=80&w=800&auto=format&fit=crop",
        colors: ["#8B7355", "#2F2F2F", "#F5F5DC"],
        collectionSlug: "vintage-moroccan",
        category: "Moroccan",
        shortDesc: "Authentic Berber rug with geometric tribal designs"
    },
    {
        id: "p8",
        name: "Beni Ourain",
        slug: "beni-ourain",
        price: 95999,
        image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=800&auto=format&fit=crop",
        hoverImage: "https://images.unsplash.com/photo-1629859591469-80bd3531fb1d?q=80&w=800&auto=format&fit=crop",
        colors: ["#FFFAF0", "#1C1C1C"],
        collectionSlug: "vintage-moroccan",
        category: "Moroccan",
        shortDesc: "Classic Beni Ourain with diamond patterns"
    },

    // Luxury Silk Collection
    {
        id: "p9",
        name: "Kashmir Silk Dream",
        slug: "kashmir-silk-dream",
        price: 229999,
        image: "https://images.unsplash.com/photo-1579705904211-12821262d49e?q=80&w=800&auto=format&fit=crop",
        hoverImage: "https://images.unsplash.com/photo-1579705904323-010df0f1aa4c?q=80&w=800&auto=format&fit=crop",
        colors: ["#4B0082", "#FFD700", "#8B0000"],
        collectionSlug: "luxury-silk",
        category: "Silk",
        shortDesc: "Exquisite hand-knotted Kashmir silk rug"
    },
    {
        id: "p10",
        name: "Silk Medallion",
        slug: "silk-medallion",
        price: 199999,
        image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?q=80&w=800&auto=format&fit=crop",
        hoverImage: "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?q=80&w=800&auto=format&fit=crop",
        colors: ["#800020", "#C0C0C0", "#000080"],
        collectionSlug: "luxury-silk",
        category: "Silk",
        shortDesc: "Luxurious silk rug with central medallion"
    }
];

// ========================================
// HELPER FUNCTIONS
// ========================================

// Get collection by slug
export function getCollectionBySlug(slug: string): Collection | undefined {
    return COLLECTIONS.find((collection) => collection.slug === slug);
}

// Get all products belonging to a collection
export function getProductsByCollection(collectionSlug: string): Product[] {
    return PRODUCTS.filter((product) => product.collectionSlug === collectionSlug);
}

// Get all collections
export function getAllCollections(): Collection[] {
    return COLLECTIONS;
}

// Get product by slug
export function getProductBySlug(slug: string): Product | undefined {
    return PRODUCTS.filter((product) => product.slug === slug)[0];
}

// ========================================
// LEGACY CHATBOT DATA (Keep for compatibility)
// ========================================

export interface Carpet {
    id: string;
    name: string;
    price: number;
    stock: number;
    category: string;
    image_url: string;
    description: string;
}

export const carpets: Carpet[] = [
    {
        id: "1",
        name: "Royal Persian Silk",
        price: 12999,
        stock: 3,
        category: "Persian",
        image_url: "https://images.unsplash.com/photo-1600166898405-da9535204843",
        description: "Handwoven silk Persian rug with intricate floral patterns",
    },
    {
        id: "2",
        name: "Vintage Moroccan Berber",
        price: 8499,
        stock: 7,
        category: "Moroccan",
        image_url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
        description: "Authentic Berber rug with geometric tribal designs",
    },
    {
        id: "3",
        name: "Modern Geometric Runner",
        price: 3299,
        stock: 12,
        category: "Modern",
        image_url: "https://images.unsplash.com/photo-1600166898329-c4c5b0f2c5c5",
        description: "Contemporary runner with bold geometric patterns",
    },
    {
        id: "4",
        name: "Antique Turkish Kilim",
        price: 15999,
        stock: 2,
        category: "Turkish",
        image_url: "https://images.unsplash.com/photo-1600166898405-da9535204843",
        description: "Rare antique kilim with traditional Turkish motifs",
    },
    {
        id: "5",
        name: "Luxury Wool Shag",
        price: 5799,
        stock: 15,
        category: "Contemporary",
        image_url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
        description: "Plush wool shag carpet in neutral tones",
    },
    {
        id: "6",
        name: "Hand-Knotted Kashmir",
        price: 22999,
        stock: 1,
        category: "Kashmir",
        image_url: "https://images.unsplash.com/photo-1600166898329-c4c5b0f2c5c5",
        description: "Exquisite hand-knotted Kashmir silk rug",
    },
    {
        id: "7",
        name: "Bohemian Jute Rug",
        price: 1899,
        stock: 20,
        category: "Bohemian",
        image_url: "https://images.unsplash.com/photo-1600166898405-da9535204843",
        description: "Natural jute rug with bohemian flair",
    },
    {
        id: "8",
        name: "Oriental Silk Blend",
        price: 9999,
        stock: 5,
        category: "Oriental",
        image_url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
        description: "Luxurious silk blend with oriental patterns",
    },
];

export function searchCarpets(keyword: string): Carpet[] {
    const lowerKeyword = keyword.toLowerCase();
    return carpets.filter(
        (carpet) =>
            carpet.name.toLowerCase().includes(lowerKeyword) ||
            carpet.category.toLowerCase().includes(lowerKeyword) ||
            carpet.description.toLowerCase().includes(lowerKeyword)
    );
}

export function getCarpetById(id: string): Carpet | undefined {
    return carpets.find((carpet) => carpet.id === id);
}
