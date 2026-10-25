if (process.loadEnvFile) process.loadEnvFile('.env');
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();

async function seed() {
  // 1. Ensure author exists
  let author = await db.blogAuthor.findFirst();
  if (!author) {
    author = await db.blogAuthor.create({
      data: {
        name: "Zishan Ansari",
        slug: "zishan-ansari",
        bio: "Curator and heritage textile specialist at Knotiq Rugs, documenting multi-generational weaving traditions of Bhadohi.",
        role: "Founder & Master Curator",
      }
    });
  }

  // 2. Ensure category exists
  let category = await db.blogCategory.findFirst();
  if (!category) {
    category = await db.blogCategory.create({
      data: {
        name: "Craftsmanship & Heritage",
        slug: "craftsmanship-and-heritage",
        description: "Deep dives into artisan weaving techniques, knotting traditions, and materials.",
      }
    });
  }

  // 3. Create or upsert sample post
  const post = await db.blogPost.upsert({
    where: { slug: "master-guide-hand-knotted-wool-silk-rugs" },
    update: {
      isPublished: true,
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
    create: {
      title: "The Master Guide to Hand-Knotted Wool & Silk Rugs",
      slug: "master-guide-hand-knotted-wool-silk-rugs",
      excerpt: "Discover the heritage, weaving techniques, knots-per-square-inch metrics, and generational care rituals behind authentic Indian hand-knotted rugs.",
      content: `<h2>Understanding the Heritage of Hand-Knotted Weaving</h2>
<p>For centuries, the weavers of Bhadohi and Mirzapur have transformed raw New Zealand wool and pure Mulberry silk into heirloom textiles designed to outlive generations. Unlike machine-tufted carpets bonded by latex adhesives, every single knot in an authentic hand-knotted carpet is tied individually around warp threads.</p>
<h2>Knots Per Square Inch (KPSI) Explained</h2>
<p>KPSI is the true gauge of artisan density and intricate detail. A rug with 150+ KPSI requires months of meticulous craftsmanship, yielding razor-sharp motifs and sublime underfoot plushness.</p>
<h2>Essential Care &amp; Maintenance Rituals</h2>
<p>Rotate your rug every six months to distribute foot traffic and sunlight evenly. Vacuum with suction only — never use rotating beater bars on delicate wool or silk pile.</p>`,
      status: "PUBLISHED",
      isPublished: true,
      publishedAt: new Date(),
      author: author.name,
      authorId: author.id,
      categoryId: category.id,
      coverImage: "https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=1200&q=80",
      coverImageAlt: "Artisan tying hand knots on vertical loom",
      wordCount: 650,
      readingTimeMin: 4,
      seoScore: 92,
      keyTakeaways: [
        "Hand-knotted rugs contain zero chemical latex adhesives, guaranteeing lifetime longevity.",
        "KPSI (Knots Per Square Inch) directly determines fine pattern resolution and durability.",
        "Suction-only vacuuming and periodic rotation maintain natural lanolin luster."
      ],
      faq: [
        {
          q: "How long does a hand-knotted rug take to weave?",
          a: "A 8×10 foot room-size rug with 150 KPSI takes a team of two master artisans approximately 5 to 7 months of continuous daily weaving."
        },
        {
          q: "Can hand-knotted wool rugs be professionally cleaned?",
          a: "Yes. In fact, professional immersion rug baths with pH-neutral solutions are recommended every 3 to 5 years."
        }
      ],
    }
  });

  console.log("Seeded sample blog post:", post.title, "-> /blog/" + post.slug);
}

seed().catch(console.error).finally(() => db.$disconnect());
