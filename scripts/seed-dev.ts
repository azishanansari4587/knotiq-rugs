import { PrismaClient, Role, TradeStatus, TradeAccountStatus, TradeMemberRole, TradeMemberStatus, TradeApplicationStatus, BlogPostStatus } from "@prisma/client";
import { hash } from "bcryptjs";

// ============================================================================
// RULE 0: DATABASE TARGET SAFETY GUARD
// ============================================================================
const dbUrl = process.env.DATABASE_URL || "";
const isLocal = dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1") || dbUrl.includes("docker-local");
const isExplicitStagingAllowed = dbUrl.includes("srv983.hstgr.io"); // User explicitly confirmed staging DB for dev/QA

if (!isLocal && !isExplicitStagingAllowed) {
  console.error("❌ [SAFETY VIOLATION]: DATABASE_URL points to an unauthorized remote host!");
  console.error("DATABASE_URL:", dbUrl.replace(/:[^:]*@/, ":****@"));
  console.error("Execution halted immediately per RULE 0.");
  process.exit(1);
}

const prisma = new PrismaClient();
const db: any = prisma;

async function main() {
  console.log("🌱 Starting idempotent dev seed...");
  console.log("🎯 Target DB:", dbUrl.replace(/:[^:]*@/, ":****@"));

  const now = new Date();
  const BCRYPT_ROUNDS = 12;

  // --------------------------------------------------------------------------
  // 1. ADMIN USER
  // --------------------------------------------------------------------------
  const adminPasswordHash = await hash("DevAdmin@2026!Secured", BCRYPT_ROUNDS);
  const adminUser = await db.user.upsert({
    where: { email: "admin@knotiq.local" },
    update: {
      password: adminPasswordHash,
      role: Role.ADMIN,
      emailVerified: now,
      mfaEnabled: false,
      mfaSecret: null,
    },
    create: {
      email: "admin@knotiq.local",
      firstName: "Admin",
      lastName: "Knotiq",
      password: adminPasswordHash,
      role: Role.ADMIN,
      emailVerified: now,
      mfaEnabled: false,
    },
  });
  console.log("✅ Admin user ready:", adminUser.email);

  // --------------------------------------------------------------------------
  // 2. CUSTOMER USER + ADDRESSES
  // --------------------------------------------------------------------------
  const customerPasswordHash = await hash("DevCustomer@2026!", BCRYPT_ROUNDS);
  const customerUser = await db.user.upsert({
    where: { email: "customer@knotiq.local" },
    update: {
      password: customerPasswordHash,
      role: Role.CUSTOMER,
      emailVerified: now,
    },
    create: {
      email: "customer@knotiq.local",
      firstName: "Aarav",
      lastName: "Sharma",
      password: customerPasswordHash,
      role: Role.CUSTOMER,
      emailVerified: now,
      phone: "+919876543210",
    },
  });

  // India Domestic Address
  const domesticAddress = await db.address.findFirst({
    where: { userId: customerUser.id, country: "India" },
  });
  if (!domesticAddress) {
    await db.address.create({
      data: {
        userId: customerUser.id,
        type: "HOME",
        street: "42 MG Road, Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        zipCode: "560038",
        country: "India",
        phone: "+919876543210",
        isDefault: true,
      },
    });
  }

  // International Address (US)
  const intlAddress = await db.address.findFirst({
    where: { userId: customerUser.id, country: "United States" },
  });
  if (!intlAddress) {
    await db.address.create({
      data: {
        userId: customerUser.id,
        type: "OFFICE",
        street: "742 Evergreen Terrace",
        city: "Springfield",
        state: "OR",
        zipCode: "97477",
        country: "United States",
        phone: "+15415550199",
        isDefault: false,
      },
    });
  }
  console.log("✅ Customer user & addresses ready:", customerUser.email);

  // --------------------------------------------------------------------------
  // 3. TRADE USERS (Approved & Pending)
  // --------------------------------------------------------------------------
  const tradePasswordHash = await hash("DevTrade@2026!", BCRYPT_ROUNDS);

  // 3A. Approved Trade Account
  const approvedTradeUser = await db.user.upsert({
    where: { email: "trade.approved@knotiq.local" },
    update: {
      password: tradePasswordHash,
      tradeStatus: TradeStatus.APPROVED,
      emailVerified: now,
    },
    create: {
      email: "trade.approved@knotiq.local",
      firstName: "Victoria",
      lastName: "Sterling",
      password: tradePasswordHash,
      role: Role.CUSTOMER,
      tradeStatus: TradeStatus.APPROVED,
      emailVerified: now,
      phone: "+12125550144",
    },
  });

  let approvedAccount = await db.tradeAccount.findFirst({
    where: { userId: approvedTradeUser.id },
  });

  if (!approvedAccount) {
    approvedAccount = await db.tradeAccount.create({
      data: {
        userId: approvedTradeUser.id,
        companyName: "Studio Atelier Interiors",
        tradingName: "Atelier Sterling NY",
        businessType: "Interior Design Firm",
        status: TradeAccountStatus.ACTIVE,
        tradeStatus: TradeStatus.APPROVED,
        country: "United States",
        city: "New York",
        currency: "USD",
        discountPercent: 20.0,
        priceMultiplier: 0.8,
        website: "https://studioatelier.example.com",
      },
    });
  }

  await db.tradeMember.upsert({
    where: {
      tradeAccountId_userId: {
        tradeAccountId: approvedAccount.id,
        userId: approvedTradeUser.id,
      },
    },
    update: {
      role: TradeMemberRole.OWNER,
      status: TradeMemberStatus.ACTIVE,
    },
    create: {
      tradeAccountId: approvedAccount.id,
      userId: approvedTradeUser.id,
      role: TradeMemberRole.OWNER,
      status: TradeMemberStatus.ACTIVE,
      title: "Principal Designer",
      phone: "+12125550144",
      canApproveOrders: true,
    },
  });
  console.log("✅ Approved Trade user ready:", approvedTradeUser.email);

  // 3B. Pending Trade Application
  const pendingTradeUser = await db.user.upsert({
    where: { email: "trade.pending@knotiq.local" },
    update: {
      password: tradePasswordHash,
      tradeStatus: TradeStatus.PENDING,
      emailVerified: now,
    },
    create: {
      email: "trade.pending@knotiq.local",
      firstName: "Tariq",
      lastName: "Mansoor",
      password: tradePasswordHash,
      role: Role.CUSTOMER,
      tradeStatus: TradeStatus.PENDING,
      emailVerified: now,
      phone: "+971501234567",
    },
  });

  await db.tradeApplication.upsert({
    where: {
      applicationNumber: "APP-DEV-001",
    },
    update: {
      status: TradeStatus.PENDING,
      appStatus: TradeApplicationStatus.PENDING,
      userId: pendingTradeUser.id,
    },
    create: {
      applicationNumber: "APP-DEV-001",
      companyName: "Loom & Haven Architectural LLC",
      businessType: "Hospitality Architecture",
      country: "United Arab Emirates",
      city: "Dubai",
      contactName: "Tariq Mansoor",
      contactRole: "Procurement Director",
      contactEmail: "trade.pending@knotiq.local",
      contactPhone: "+971501234567",
      emailVerifiedAt: now,
      categoriesOfInterest: ["Hand-Knotted", "Silk", "Custom Contract Rugs"],
      estimatedVolume: "$100k-$250k / year",
      status: TradeStatus.PENDING,
      appStatus: TradeApplicationStatus.PENDING,
      userId: pendingTradeUser.id,
    },
  });
  console.log("✅ Pending Trade user & application ready:", pendingTradeUser.email);

  // --------------------------------------------------------------------------
  // 4. ARTISAN
  // --------------------------------------------------------------------------
  const artisan = await db.artisan.upsert({
    where: { slug: "master-weaver-zishan" },
    update: { isActive: true },
    create: {
      name: "Master Weaver Zishan Ansari",
      slug: "master-weaver-zishan",
      title: "Master Weaver & Loom Sculptor",
      experience: "25+ Years",
      location: "Bhadohi, Uttar Pradesh, India",
      bio: "Born into a lineage of fourth-generation Bhadohi weavers, Zishan preserves centuries-old double-knotting techniques.",
      isActive: true,
    },
  });

  // --------------------------------------------------------------------------
  // 5. CATEGORIES (3)
  // --------------------------------------------------------------------------
  const catModern = await db.category.upsert({
    where: { slug: "modern-minimalist" },
    update: {},
    create: {
      name: "Modern & Minimalist",
      slug: "modern-minimalist",
      description: "Subtle textures, architectural geometry, and pure unadorned wool.",
      sortOrder: 1,
    },
  });

  const catTraditional = await db.category.upsert({
    where: { slug: "traditional-oriental" },
    update: {},
    create: {
      name: "Traditional & Oriental",
      slug: "traditional-oriental",
      description: "Intricate Persian motifs, floral arabesques, and timeless heritage medallions.",
      sortOrder: 2,
    },
  });

  const catVintage = await db.category.upsert({
    where: { slug: "vintage-heritage" },
    update: {},
    create: {
      name: "Vintage & Heritage",
      slug: "vintage-heritage",
      description: "Distressed patinas, antique vegetable dyes, and heirloom artisanal character.",
      sortOrder: 3,
    },
  });
  console.log("✅ 3 Categories seeded.");

  // --------------------------------------------------------------------------
  // 6. COLLECTIONS (2)
  // --------------------------------------------------------------------------
  const colHeritage = await db.collection.upsert({
    where: { slug: "heritage-loom" },
    update: {},
    create: {
      name: "Heritage Loom Collection",
      slug: "heritage-loom",
      description: "Artisanal hand-knotted masterpieces woven with hand-spun New Zealand wool.",
      isFeatured: true,
      isActive: true,
    },
  });

  const colSilk = await db.collection.upsert({
    where: { slug: "silk-odyssey" },
    update: {},
    create: {
      name: "Silk Odyssey Atelier",
      slug: "silk-odyssey",
      description: "Luminous Mulberry silk creations that shimmer under changing ambient light.",
      isFeatured: true,
      isActive: true,
    },
  });
  console.log("✅ 2 Collections seeded.");

  // --------------------------------------------------------------------------
  // 7. PRODUCTS (8-10 with variants, price-on-request, out-of-stock, archived)
  // --------------------------------------------------------------------------
  const productsData = [
    {
      name: "Agra Royal Silk Rug",
      slug: "agra-royal-silk",
      categoryId: catTraditional.id,
      collectionId: colSilk.id,
      basePrice: 85000,
      isFeatured: true,
      isNewArrival: true,
      isArchived: false,
      material: "Pure Mulberry Silk & Wool",
      construction: "Hand-Knotted (400 KPSI)",
      variants: [
        { sku: "AGRA-SLK-5X8", size: "5x8 ft", color: "Imperial Ruby", price: 85000, stock: 4 },
        { sku: "AGRA-SLK-8X10", size: "8x10 ft", color: "Imperial Ruby", price: 145000, stock: 2 },
      ],
    },
    {
      name: "Jaipur Geometric Wool Rug",
      slug: "jaipur-geometric-wool",
      categoryId: catModern.id,
      collectionId: colHeritage.id,
      basePrice: 42000,
      isFeatured: true,
      isNewArrival: false,
      isArchived: false,
      material: "100% New Zealand Hand-Spun Wool",
      construction: "Hand-Tufted High-Low Pile",
      variants: [
        { sku: "JPR-GEO-6X9", size: "6x9 ft", color: "Oatmeal Slate", price: 42000, stock: 8 },
        { sku: "JPR-GEO-8X10", size: "8x10 ft", color: "Oatmeal Slate", price: 68000, stock: 5 },
      ],
    },
    {
      name: "Kashmir Paisley Loom Rug",
      slug: "kashmir-paisley-loom",
      categoryId: catTraditional.id,
      collectionId: colHeritage.id,
      basePrice: 65000,
      isFeatured: false,
      isNewArrival: true,
      isArchived: false,
      material: "Bikaner Virgin Wool",
      construction: "Hand-Knotted",
      variants: [
        { sku: "KSH-PSL-5X8", size: "5x8 ft", color: "Antique Indigo", price: 65000, stock: 3 },
      ],
    },
    {
      name: "Persian Medallion Runner",
      slug: "persian-medallion-runner",
      categoryId: catTraditional.id,
      collectionId: colHeritage.id,
      basePrice: 28000,
      isFeatured: false,
      isNewArrival: false,
      isArchived: false,
      material: "Wool on Cotton Warp",
      construction: "Hand-Knotted Runner",
      variants: [
        { sku: "PER-RUN-2X8", size: "2.5x8 ft", color: "Crimson Gold", price: 28000, stock: 6 },
        { sku: "PER-RUN-2X12", size: "2.5x12 ft", color: "Crimson Gold", price: 39000, stock: 3 },
      ],
    },
    {
      name: "Minimalist Ivory Wool Rug",
      slug: "minimalist-ivory-wool",
      categoryId: catModern.id,
      collectionId: colHeritage.id,
      basePrice: 35000,
      isFeatured: true,
      isNewArrival: false,
      isArchived: false,
      material: "Unbleached Natural Wool",
      construction: "Flatweave Dhurrie",
      variants: [
        { sku: "MIN-IVR-5X8", size: "5x8 ft", color: "Natural Ivory", price: 35000, stock: 10 },
        { sku: "MIN-IVR-8X10", size: "8x10 ft", color: "Natural Ivory", price: 58000, stock: 4 },
      ],
    },
    {
      name: "Ziegler Sultanabad Heritage Rug",
      slug: "ziegler-sultanabad-rug",
      categoryId: catVintage.id,
      collectionId: colHeritage.id,
      basePrice: 92000,
      isFeatured: false,
      isNewArrival: false,
      isArchived: false,
      material: "Stonewashed Gazni Wool",
      construction: "Hand-Knotted Antique Wash",
      variants: [
        { sku: "ZGL-SLT-8X10", size: "8x10 ft", color: "Faded Terracotta", price: 92000, stock: 3 },
      ],
    },
    // TEST CASE: Price on Request (basePrice: 0 & variant.price: 0)
    {
      name: "Bespoke Sovereign Palace Carpet",
      slug: "bespoke-sovereign-carpet",
      categoryId: catTraditional.id,
      collectionId: colSilk.id,
      basePrice: 0,
      isFeatured: true,
      isNewArrival: false,
      isArchived: false,
      material: "Fine Real Gold Zari & Mulberry Silk",
      construction: "Couture Commission Only",
      variants: [
        { sku: "BSPK-SOV-CUSTOM", size: "Custom Dimensions", color: "Palace Gold", price: 0, stock: 1 },
      ],
    },
    // TEST CASE: Out of Stock Variant (stock: 0)
    {
      name: "Tribal Nomadic Kilim",
      slug: "tribal-nomadic-kilim",
      categoryId: catVintage.id,
      collectionId: colHeritage.id,
      basePrice: 19500,
      isFeatured: false,
      isNewArrival: false,
      isArchived: false,
      material: "Organic Mountain Wool",
      construction: "Handwoven Slit Kilim",
      variants: [
        { sku: "TRB-KLM-4X6", size: "4x6 ft", color: "Rust Ochre", price: 19500, stock: 0 },
      ],
    },
    // TEST CASE: Archived Product
    {
      name: "Vintage Oushak Reserve Rug",
      slug: "vintage-oushak-reserve",
      categoryId: catVintage.id,
      collectionId: colHeritage.id,
      basePrice: 110000,
      isFeatured: false,
      isNewArrival: false,
      isArchived: true,
      material: "Vintage Anatolian Wool",
      construction: "Hand-Knotted 1960s",
      variants: [
        { sku: "VNT-OSH-9X12", size: "9x12 ft", color: "Muted Sage", price: 110000, stock: 1 },
      ],
    },
  ];

  for (const p of productsData) {
    const product = await db.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        basePrice: p.basePrice,
        isFeatured: p.isFeatured,
        isNewArrival: p.isNewArrival,
        isArchived: p.isArchived,
        categoryId: p.categoryId,
        collectionId: p.collectionId,
        artisanId: artisan.id,
        material: p.material,
        construction: p.construction,
        description: `Handcrafted ${p.name} created by master weavers in Bhadohi. Exceptional craftsmanship and premium fibers.`,
      },
      create: {
        name: p.name,
        slug: p.slug,
        basePrice: p.basePrice,
        isFeatured: p.isFeatured,
        isNewArrival: p.isNewArrival,
        isArchived: p.isArchived,
        categoryId: p.categoryId,
        collectionId: p.collectionId,
        artisanId: artisan.id,
        material: p.material,
        construction: p.construction,
        description: `Handcrafted ${p.name} created by master weavers in Bhadohi. Exceptional craftsmanship and premium fibers.`,
      },
    });

    // Seed product image
    const existingImg = await db.productImage.findFirst({
      where: { productId: product.id },
    });
    if (!existingImg) {
      await db.productImage.create({
        data: {
          productId: product.id,
          url: "https://images.unsplash.com/photo-1600121848594-d8644e57abab?q=80&w=1200",
          altText: `${p.name} handcrafted rug view`,
          isMain: true,
        },
      });
    }

    // Seed variants
    for (const v of p.variants) {
      await db.productVariant.upsert({
        where: { sku: v.sku },
        update: {
          size: v.size,
          color: v.color,
          price: v.price,
          stock: v.stock,
        },
        create: {
          productId: product.id,
          sku: v.sku,
          size: v.size,
          color: v.color,
          price: v.price,
          stock: v.stock,
        },
      });
    }
  }
  console.log(`✅ ${productsData.length} Products & Variants seeded.`);

  // --------------------------------------------------------------------------
  // 8. PROMOTIONAL OFFERS & COUPONS (1 active, 1 expired)
  // --------------------------------------------------------------------------
  await db.offer.upsert({
    where: { slug: "diwali-2026" },
    update: {
      isActive: true,
      autoApply: true,
      validFrom: new Date("2026-10-01"),
      validUntil: new Date("2026-11-30"),
      discountValue: 20,
    },
    create: {
      title: "DIWALI-2026",
      slug: "diwali-2026",
      discountType: "PERCENTAGE",
      discountValue: 20,
      validFrom: new Date("2026-10-01"),
      validUntil: new Date("2026-11-30"),
      isActive: true,
      autoApply: true,
      stackable: false,
      priority: 1,
    },
  });

  await db.offer.upsert({
    where: { slug: "summer-2025-expired" },
    update: {
      isActive: true,
      validFrom: new Date("2025-05-01"),
      validUntil: new Date("2025-06-30"),
    },
    create: {
      title: "SUMMER-2025",
      slug: "summer-2025-expired",
      discountType: "PERCENTAGE",
      discountValue: 15,
      validFrom: new Date("2025-05-01"),
      validUntil: new Date("2025-06-30"),
      isActive: true,
      autoApply: false,
    },
  });

  await db.coupon.upsert({
    where: { code: "DIWALI-2026" },
    update: {
      isActive: true,
      value: 20,
      startsAt: new Date("2026-10-01"),
      endsAt: new Date("2026-11-30"),
    },
    create: {
      code: "DIWALI-2026",
      description: "Festive Season 20% Off Storewide",
      type: "PERCENT",
      value: 20,
      currency: "INR",
      startsAt: new Date("2026-10-01"),
      endsAt: new Date("2026-11-30"),
      isActive: true,
    },
  });

  await db.coupon.upsert({
    where: { code: "EXPIRED-2025" },
    update: {
      startsAt: new Date("2025-01-01"),
      endsAt: new Date("2025-02-01"),
    },
    create: {
      code: "EXPIRED-2025",
      description: "Old Expired Code",
      type: "PERCENT",
      value: 10,
      currency: "INR",
      startsAt: new Date("2025-01-01"),
      endsAt: new Date("2025-02-01"),
      isActive: true,
    },
  });
  console.log("✅ Active and expired Offers/Coupons seeded.");

  // --------------------------------------------------------------------------
  // 9. BLOG (1 Category, 1 Author, 2 Published, 1 Draft, 1 Scheduled)
  // --------------------------------------------------------------------------
  const blogCategory = await db.blogCategory.upsert({
    where: { slug: "atelier-craftsmanship" },
    update: {},
    create: {
      name: "Atelier Craftsmanship",
      slug: "atelier-craftsmanship",
      description: "Stories of looms, natural dyeing traditions, and the artistry of carpet weaving.",
    },
  });

  const blogAuthor = await db.blogAuthor.upsert({
    where: { slug: "master-artisan-zishan" },
    update: {},
    create: {
      name: "Master Artisan Zishan",
      slug: "master-artisan-zishan",
      role: "Head Loom Director",
      bio: "Authority on hand-knotted Persian and Kashmiri knotting techniques.",
    },
  });

  // Post 1: Published
  await db.blogPost.upsert({
    where: { slug: "art-of-hand-knotting-carpets" },
    update: {
      status: BlogPostStatus.PUBLISHED,
      isPublished: true,
      publishedAt: new Date(),
    },
    create: {
      title: "The Sacred Art of Hand-Knotted Carpets: A Bhadohi Legacy",
      slug: "art-of-hand-knotting-carpets",
      excerpt: "Explore how hundreds of thousands of individual knots come together to form an indestructible heirloom.",
      content: "<p>In the quiet looms of Bhadohi, master weavers spend six to nine months tying knots one by one. Hand-knotting is not merely a craft; it is a sacred meditation in wool and silk.</p>",
      status: BlogPostStatus.PUBLISHED,
      isPublished: true,
      publishedAt: new Date(),
      author: "Master Artisan Zishan",
      authorId: blogAuthor.id,
      categoryId: blogCategory.id,
    },
  });

  // Post 2: Published
  await db.blogPost.upsert({
    where: { slug: "natural-vegetable-dyes-wool" },
    update: {
      status: BlogPostStatus.PUBLISHED,
      isPublished: true,
      publishedAt: new Date(),
    },
    create: {
      title: "Alchemy of Natural Vegetable Dyes in Persian Looms",
      slug: "natural-vegetable-dyes-wool",
      excerpt: "From madder root reds to pomegranate rind golds, discover how natural botanicals age gracefully over decades.",
      content: "<p>Unlike synthetic chemical dyes that fade harshly under sunlight, authentic vegetable dyes soften and patina into breathtaking antique hues.</p>",
      status: BlogPostStatus.PUBLISHED,
      isPublished: true,
      publishedAt: new Date(),
      author: "Master Artisan Zishan",
      authorId: blogAuthor.id,
      categoryId: blogCategory.id,
    },
  });

  // Post 3: Draft
  await db.blogPost.upsert({
    where: { slug: "draft-caring-for-pure-silk-rugs" },
    update: { status: BlogPostStatus.DRAFT },
    create: {
      title: "Draft: Care Guide for Mulberry Silk Rugs",
      slug: "draft-caring-for-pure-silk-rugs",
      excerpt: "Essential preservation techniques for luxury silk floor textiles.",
      content: "<p>Work in progress notes on vacuuming without beater bars and humidity control.</p>",
      status: BlogPostStatus.DRAFT,
      author: "Master Artisan Zishan",
      authorId: blogAuthor.id,
      categoryId: blogCategory.id,
    },
  });

  // Post 4: Scheduled
  await db.blogPost.upsert({
    where: { slug: "future-trends-luxury-carpets-2027" },
    update: { status: BlogPostStatus.SCHEDULED },
    create: {
      title: "Future Aesthetics: Rug Color Palettes of 2027",
      slug: "future-trends-luxury-carpets-2027",
      excerpt: "Forecast of interior design trends and bespoke rug commissions.",
      content: "<p>Architectural minimalism meets rich earthy ochres in upcoming luxury living spaces.</p>",
      status: BlogPostStatus.SCHEDULED,
      author: "Master Artisan Zishan",
      authorId: blogAuthor.id,
      categoryId: blogCategory.id,
    },
  });
  console.log("✅ Blog Posts (2 published, 1 draft, 1 scheduled) seeded.");

  // --------------------------------------------------------------------------
  // 10. PAYMENT METHODS
  // --------------------------------------------------------------------------
  await db.paymentMethod.upsert({
    where: { provider: "cod" },
    update: { isEnabled: true, isTestMode: false },
    create: {
      provider: "cod",
      isEnabled: true,
      isTestMode: false,
      config: { displayName: "Cash on Delivery (COD)", sortOrder: 1, allowedCountries: ["IN"] },
    },
  });

  await db.paymentMethod.upsert({
    where: { provider: "wire" },
    update: { isEnabled: true, isTestMode: false },
    create: {
      provider: "wire",
      isEnabled: true,
      isTestMode: false,
      config: {
        displayName: "International Bank Wire (SWIFT / NEFT)",
        sortOrder: 2,
        instructions: "Beneficiary: Knotiq Rugs Private Limited\nBank: State Bank of India\nIFSC: SBIN0001234\nSWIFT: SBININBB123",
      },
    },
  });

  await db.paymentMethod.upsert({
    where: { provider: "stripe" },
    update: { isEnabled: true, isTestMode: true },
    create: {
      provider: "stripe",
      isEnabled: true,
      isTestMode: true,
      config: { displayName: "Credit / Debit Card (Stripe Test)", sortOrder: 3 },
    },
  });

  await db.paymentMethod.upsert({
    where: { provider: "razorpay" },
    update: { isEnabled: true, isTestMode: true },
    create: {
      provider: "razorpay",
      isEnabled: true,
      isTestMode: true,
      config: { displayName: "UPI / Cards / NetBanking (Razorpay Test)", sortOrder: 4 },
    },
  });
  console.log("✅ Payment Methods (COD, Wire, Stripe Test, Razorpay Test) seeded.");

  // --------------------------------------------------------------------------
  // 11. GLOBAL SETTINGS
  // --------------------------------------------------------------------------
  await db.settings.upsert({
    where: { id: "settings" },
    update: {
      storeName: "Knotiq Rugs",
      supportEmail: "info@knotiqrugs.com",
      supportPhone: "+971 58 254 9695",
      isPriceVisible: true,
      defaultCurrency: "INR",
      guestCheckoutEnabled: true,
      freeShippingThreshold: 50000,
    },
    create: {
      id: "settings",
      storeName: "Knotiq Rugs",
      supportEmail: "info@knotiqrugs.com",
      supportPhone: "+971 58 254 9695",
      isPriceVisible: true,
      defaultCurrency: "INR",
      guestCheckoutEnabled: true,
      freeShippingThreshold: 50000,
    },
  });
  console.log("✅ Global Store Settings seeded.");

  // --------------------------------------------------------------------------
  // 12. BANNER & SAMPLE REVIEW
  // --------------------------------------------------------------------------
  const existingBanner = await db.banner.findFirst({
    where: { title: "Haute Loom Atelier Autumn 2026" },
  });
  if (!existingBanner) {
    await db.banner.create({
      data: {
        title: "Haute Loom Atelier Autumn 2026",
        imageUrl: "https://images.unsplash.com/photo-1600121848594-d8644e57abab?q=80&w=1600",
        link: "/shop",
        isActive: true,
      },
    });
  }

  const sampleProduct = await db.product.findUnique({
    where: { slug: "agra-royal-silk" },
  });
  if (sampleProduct) {
    await db.review.upsert({
      where: {
        userId_productId: {
          userId: customerUser.id,
          productId: sampleProduct.id,
        },
      },
      update: {
        rating: 5,
        comment: "Exquisite luster and softness! The craftsmanship exceeded all expectations.",
      },
      create: {
        userId: customerUser.id,
        productId: sampleProduct.id,
        rating: 5,
        comment: "Exquisite luster and softness! The craftsmanship exceeded all expectations.",
      },
    });
  }
  console.log("✅ Banner & Reviews seeded.");

  console.log("\n========================================================");
  console.log("🎉 SEED COMPLETED SUCCESSFULLY!");
  console.log("========================================================");
  console.log("ADMIN:    admin@knotiq.local     / DevAdmin@2026!Secured");
  console.log("CUSTOMER: customer@knotiq.local  / DevCustomer@2026!");
  console.log("TRADE:    trade.approved@knotiq.local / DevTrade@2026!");
  console.log("PENDING:  trade.pending@knotiq.local  / DevTrade@2026!");
  console.log("========================================================");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
