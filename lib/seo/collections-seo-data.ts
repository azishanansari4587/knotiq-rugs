/**
 * Comprehensive SEO Content & FAQ Metadata for Collections
 * Site: knotiqrugs.com
 *
 * Each collection features:
 * - 300 to 500 words of unique, human-crafted content (Intro, Buying Guide, and FAQ)
 * - Exact targeted main keyword repeated naturally 2-3 times
 * - Internal links to matching rug categories, /customize-inquiry, and /trade
 * - Structured FAQ data for UI rendering and FAQPage JSON-LD schema
 */

export interface CollectionFaq {
  question: string;
  answerHtml: string;
  answerPlain: string;
}

export interface CollectionBuyingGuideSection {
  title: string;
  contentHtml: string;
}

export interface CollectionSeoData {
  slug: string;
  name: string;
  mainKeyword: string;
  metaTitle: string;
  metaDescription: string;
  introHtml: string;
  buyingGuide: {
    heading: string;
    sections: CollectionBuyingGuideSection[];
  };
  faqs: CollectionFaq[];
}

export const COLLECTIONS_SEO_DATA: Record<string, CollectionSeoData> = {
  "shaggy-collections": {
    slug: "shaggy-collections",
    name: "Shaggy Rugs",
    mainKeyword: "shaggy rugs",
    metaTitle: "Shaggy Rugs | Luxury Deep Pile Carpets | Knotiq Rugs",
    metaDescription:
      "Explore plush shaggy rugs handcrafted with pure wool by Knotiq Rugs artisans. Deep pile comfort for cozy bedrooms and living rooms. Custom sizes available.",
    introHtml:
      "Our plush <strong class=\"font-medium text-stone-900\">shaggy rugs</strong> bring warmth and tactile indulgence to bedrooms, lounges, and private reading nooks. Crafted with care by Knotiq Rugs artisans, each carpet features dense tufts of pure natural wool that cushion every step while dampening room echoes. Whether you prefer an understated ivory tone or a richer earthy shade, explore our <a href=\"/category/hand-tufted-rugs\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">hand-tufted rugs</a> crafted for exceptional softness beneath your feet.",
    buyingGuide: {
      heading: "A Guide to Selecting and Caring for Shaggy Wool Rugs",
      sections: [
        {
          title: "Sizing for Maximum Comfort",
          contentHtml:
            "In living rooms, choose a generous area rug that extends under the front legs of sofas to anchor the seating zone. For bedrooms, long runners flanking the bedside ensure your feet land on deep pile every morning. If standard dimensions do not fit your space, we craft tailored pieces through our <a href=\"/customize-inquiry\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">custom rug inquiry</a> service.",
        },
        {
          title: "Pile Height and Everyday Texture",
          contentHtml:
            "Deep pile surfaces range from 25mm to 45mm, delivering a sinking comfort that flat weaves cannot replicate. Pure wool fibres maintain their natural spring, recovering their upright shape even after prolonged foot traffic.",
        },
        {
          title: "Harmonizing with Your Decor",
          contentHtml:
            "High-texture shaggy rugs contrast beautifully against sleek leather seating, hardwood floors, and minimalist metal finishes, balancing cool modern elements with inviting warmth.",
        },
        {
          title: "Vacuuming and Shedding Care",
          contentHtml:
            "New wool shags naturally shed initial loose fibres. Vacuum gently once a week using suction only without a rotating beater bar to protect yarn tufts, and shake smaller mats outdoors periodically.",
        },
      ],
    },
    faqs: [
      {
        question: "Do shaggy wool rugs shed over time?",
        answerHtml:
          "Initial shedding of loose yarn fibres is completely natural during the first few weeks. Regular suction-only vacuuming settles the weave, leaving you with a durable, cloud-soft surface that lasts for years.",
        answerPlain:
          "Initial shedding of loose yarn fibres is completely natural during the first few weeks. Regular suction-only vacuuming settles the weave, leaving you with a durable, cloud-soft surface that lasts for years.",
      },
      {
        question: "Where should deep pile shaggy rugs be placed in the home?",
        answerHtml:
          "Shaggy carpets excel in low to medium-traffic zones such as primary bedrooms, nurseries, and cozy family lounges where barefoot comfort takes priority over heavy shoe passage.",
        answerPlain:
          "Shaggy carpets excel in low to medium-traffic zones such as primary bedrooms, nurseries, and cozy family lounges where barefoot comfort takes priority over heavy shoe passage.",
      },
      {
        question: "How do I remove spot stains from deep pile wool?",
        answerHtml:
          "Blot liquid spills immediately using a clean, dry cotton cloth without rubbing. Sponge the spot gently with lukewarm water and a mild wool-safe detergent, then allow it to dry thoroughly.",
        answerPlain:
          "Blot liquid spills immediately using a clean, dry cotton cloth without rubbing. Sponge the spot gently with lukewarm water and a mild wool-safe detergent, then allow it to dry thoroughly.",
      },
      {
        question: "Can interior designers order bespoke shaggy carpets for projects?",
        answerHtml:
          "Yes. We partner with interior designers and architectural firms through our <a href=\"/trade\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">B2B trade program</a>, providing custom yarn densities, specific pile heights, and trade pricing.",
        answerPlain:
          "Yes. We partner with interior designers and architectural firms through our B2B trade program, providing custom yarn densities, specific pile heights, and trade pricing.",
      },
    ],
  },

  "abstract-collection": {
    slug: "abstract-collection",
    name: "Modern Abstract Rugs",
    mainKeyword: "modern abstract rugs",
    metaTitle: "Modern Abstract Rugs | Artisan Wool Art | Knotiq Rugs",
    metaDescription:
      "Shop handcrafted modern abstract rugs by Knotiq Rugs. Fluid contemporary patterns and natural wool yarns designed as floor art for modern interiors.",
    introHtml:
      "Our <strong class=\"font-medium text-stone-900\">modern abstract rugs</strong> transform contemporary floors into dynamic artistic canvasses that ground your living space. Handcrafted by master Knotiq Rugs artisans using hand-dyed wool yarns, each composition celebrates fluid linework, tonal gradients, and geometric asymmetry. Whether you want to complement subtle architectural furniture or introduce an energetic focal point, these designer pieces harmonize effortlessly with our <a href=\"/category/hand-tufted-rugs\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">hand-tufted rugs</a> collection.",
    buyingGuide: {
      heading: "Curating and Styling Abstract Art Carpets in Modern Interiors",
      sections: [
        {
          title: "Room Placement and Proportions",
          contentHtml:
            "Treat an abstract carpet like floor art. Leave at least twelve to eighteen inches of bare flooring around the perimeter so the artwork breathes within your architectural layout. For unusually proportioned living rooms, commission bespoke proportions through our <a href=\"/customize-inquiry\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">custom size inquiry</a> studio.",
        },
        {
          title: "Carved Textures and Yarn Depths",
          contentHtml:
            "Many modern abstract rugs incorporate multi-level shearing where artisans hand-carve yarn boundaries. This textural variation creates shadow lines that shift gracefully under morning and evening ambient lighting.",
        },
        {
          title: "Color Coordination with Furniture",
          contentHtml:
            "Pick one secondary hue from the rug pattern and reflect it in throw cushions, artwork, or stoneware ceramics. Neutral seating allows multi-tonal abstract carpets to take center stage without visual conflict.",
        },
        {
          title: "Preserving Expressive Linework",
          contentHtml:
            "Rotate your rug every six months to balance natural sun exposure and furniture pressure points. Use quality felt padding underneath to protect the foundation weave.",
        },
      ],
    },
    faqs: [
      {
        question: "How do I choose colors for modern abstract rugs?",
        answerHtml:
          "Look at your room's existing palette. If your walls and sofas are neutral cream, grey, or wood, a bold chromatic abstract adds vitality. For vibrant rooms, select muted abstract tones like sage and clay.",
        answerPlain:
          "Look at your room's existing palette. If your walls and sofas are neutral cream, grey, or wood, a bold chromatic abstract adds vitality. For vibrant rooms, select muted abstract tones like sage and clay.",
      },
      {
        question: "Can an abstract rug serve as the primary centerpiece of a room?",
        answerHtml:
          "Absolutely. An expressive abstract design functions as a foundation piece. By keeping surrounding furniture sleek and minimalist, the carpet becomes an engaging conversation starter.",
        answerPlain:
          "Absolutely. An expressive abstract design functions as a foundation piece. By keeping surrounding furniture sleek and minimalist, the carpet becomes an engaging conversation starter.",
      },
      {
        question: "Are Knotiq Rugs abstract designs durable for daily family life?",
        answerHtml:
          "Yes, our artisans craft each piece with dense wool yarns. Natural wool is inherently resilient, naturally stain-repellent, and holds its visual vitality under everyday home use.",
        answerPlain:
          "Yes, our artisans craft each piece with dense wool yarns. Natural wool is inherently resilient, naturally stain-repellent, and holds its visual vitality under everyday home use.",
      },
      {
        question: "Do you supply abstract rugs for commercial hospitality or corporate spaces?",
        answerHtml:
          "Yes. Hospitality specifiers, luxury hotels, and commercial developers can access custom scales, fire-rated backings, and bulk sample kits via our <a href=\"/trade\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">trade portal</a>.",
        answerPlain:
          "Yes. Hospitality specifiers, luxury hotels, and commercial developers can access custom scales, fire-rated backings, and bulk sample kits via our trade portal.",
      },
    ],
  },

  "floral-collections": {
    slug: "floral-collections",
    name: "Floral Rugs",
    mainKeyword: "floral rugs",
    metaTitle: "Floral Rugs | Botanical Artisan Wool Carpets | Knotiq",
    metaDescription:
      "Discover elegant floral rugs by Knotiq Rugs artisans. Handcrafted botanical patterns in premium wool yarns that bring timeless nature indoors. Order today.",
    introHtml:
      "Our handcrafted <strong class=\"font-medium text-stone-900\">floral rugs</strong> capture the quiet poetry of botanical gardens, blooming meadows, and lush organic foliage. Painstakingly woven by Knotiq Rugs artisans using resilient natural wool, these carpets balance expressive botanical petals with graceful, grounded backgrounds. Explore our curated floral designs alongside our wider <a href=\"/category/hand-tufted-rugs\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">hand-tufted rugs</a> selection to cultivate a welcoming, nature-inspired aesthetic in living rooms, sunrooms, and bedrooms.",
    buyingGuide: {
      heading: "Designing with Botanical Motifs: The Floral Rug Styling Guide",
      sections: [
        {
          title: "Scale and Room Dimensions",
          contentHtml:
            "Large-scale botanical petals open up compact living areas by making the floor feel expansive, whereas delicate micro-florals suit intimate dining spaces and quiet studies. For non-standard spaces or custom room layouts, request tailored dimensions through our <a href=\"/customize-inquiry\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">bespoke rug inquiry</a>.",
        },
        {
          title: "Contrasting with Plain Furniture",
          contentHtml:
            "Pair energetic floral rugs with solid upholstery in linen, bouclé, or smooth velvet. Let the rug introduce organic softness while your furniture provides clean, grounding lines.",
        },
        {
          title: "Traditional Heritage vs Contemporary Florals",
          contentHtml:
            "Classic damask florals evoke European estate charm, while modern stylized leaves and abstract watercolored petals complement mid-century and Scandinavian decor.",
        },
        {
          title: "Routine Care and Wool Maintenance",
          contentHtml:
            "Natural wool fibres possess natural lanolin wax which repels everyday liquids. Blot accidental spills promptly and vacuum across the direction of the pile to maintain crisp motif definition.",
        },
      ],
    },
    faqs: [
      {
        question: "Will a floral carpet overpower a small living space?",
        answerHtml:
          "Not when styled thoughtfully. Choose botanical designs with open background spacing or soft neutral grounds like ivory and oat. This allows the blooms to add warmth without overwhelming your room.",
        answerPlain:
          "Not when styled thoughtfully. Choose botanical designs with open background spacing or soft neutral grounds like ivory and oat. This allows the blooms to add warmth without overwhelming your room.",
      },
      {
        question: "Are your floral carpets printed or woven with wool yarn?",
        answerHtml:
          "Every piece in our collection is crafted by hand using individually dyed wool yarns. We never print onto synthetic fabrics, ensuring rich depth, tactile substance, and lasting heirloom quality.",
        answerPlain:
          "Every piece in our collection is crafted by hand using individually dyed wool yarns. We never print onto synthetic fabrics, ensuring rich depth, tactile substance, and lasting heirloom quality.",
      },
      {
        question: "How do I match drapery and wall colors to a floral pattern?",
        answerHtml:
          "Identify the subtlest secondary accent within the petals—such as olive green, blush, or terracotta—and match your curtains or accent walls to that tone for cohesive harmony.",
        answerPlain:
          "Identify the subtlest secondary accent within the petals—such as olive green, blush, or terracotta—and match your curtains or accent walls to that tone for cohesive harmony.",
      },
      {
        question: "Can boutique hotels or residential developers purchase floral rugs in volume?",
        answerHtml:
          "Yes, we work directly with hospitality firms, boutique guest houses, and interior designers through our <a href=\"/trade\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">trade program</a>, providing wholesale pricing and custom colourway development.",
        answerPlain:
          "Yes, we work directly with hospitality firms, boutique guest houses, and interior designers through our trade program, providing wholesale pricing and custom colourway development.",
      },
    ],
  },

  "geometric-collections": {
    slug: "geometric-collections",
    name: "Geometric Rugs",
    mainKeyword: "geometric rugs",
    metaTitle: "Geometric Rugs | Modern Wool Area Carpets | Knotiq",
    metaDescription:
      "Shop handcrafted geometric rugs by Knotiq Rugs artisans. Clean lines, diamonds, and color-block motifs in natural wool. Perfect for modern spaces.",
    introHtml:
      "Our architectural <strong class=\"font-medium text-stone-900\">geometric rugs</strong> bring structured elegance, clean rhythmic angles, and intentional symmetry into modern living spaces. Hand-finished by Knotiq Rugs artisans using natural wool fibres, these carpets feature sharp diamonds, Moroccan trellis, and contemporary color-blocking. Discover how clean mathematical geometry establishes order in open-plan apartments, and browse our complementary <a href=\"/category/flat-weave-rugs\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">flat-weave rugs</a> for lightweight, versatile styling across dining areas and entryways.",
    buyingGuide: {
      heading: "Architectural Order: How to Select and Style Geometric Carpets",
      sections: [
        {
          title: "Creating Spatial Optical Illusion",
          contentHtml:
            "Repeating geometric lines guide the eye outwards, visually expanding smaller rooms. Directional stripes or elongated diamonds make narrow rooms appear wider and longer. Should your floor plan require customized dimensions, explore our <a href=\"/customize-inquiry\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">bespoke size service</a>.",
        },
        {
          title: "Calibrating Pattern Scale",
          contentHtml:
            "Bold, oversized geometric rugs suit expansive open-plan lounges, anchoring seating groups clearly. Conversely, tight grids and micro-hexagons lend sophisticated visual interest under glass dining tables and home office desks.",
        },
        {
          title: "Balancing Angles with Curved Silhouettes",
          contentHtml:
            "Pair crisp geometric patterns with rounded coffee tables, curved bouclé armchairs, or arched floor lamps to create a pleasant dialogue between soft curves and rectilinear lines.",
        },
        {
          title: "Maintaining Clean Geometry",
          contentHtml:
            "Regularly rotate your geometric floor covering 180 degrees to equalize foot traffic along dominant walking lines, ensuring edges and symmetry remain pristine.",
        },
      ],
    },
    faqs: [
      {
        question: "Do geometric carpets clash with patterned cushions or wallpaper?",
        answerHtml:
          "You can blend patterns easily by varying scale. Pair a broad, large-scale geometric floor pattern with fine pinstripes or organic floral cushions, keeping a unified palette across the room.",
        answerPlain:
          "You can blend patterns easily by varying scale. Pair a broad, large-scale geometric floor pattern with fine pinstripes or organic floral cushions, keeping a unified palette across the room.",
      },
      {
        question: "Are geometric rugs suitable under dining table chairs?",
        answerHtml:
          "Yes. Flat-woven and low-profile geometric wool carpets allow dining chairs to slide smoothly without catching, while resisting compression marks under table legs.",
        answerPlain:
          "Yes. Flat-woven and low-profile geometric wool carpets allow dining chairs to slide smoothly without catching, while resisting compression marks under table legs.",
      },
      {
        question: "How does wool yarn improve geometric line precision?",
        answerHtml:
          "Our artisans hand-align individual wool knots and tufts with pinpoint accuracy, producing razor-sharp visual transitions between contrasting yarn colors that synthetic alternatives cannot match.",
        answerPlain:
          "Our artisans hand-align individual wool knots and tufts with pinpoint accuracy, producing razor-sharp visual transitions between contrasting yarn colors that synthetic alternatives cannot match.",
      },
      {
        question: "Do you offer trade discounts on geometric collections for commercial offices?",
        answerHtml:
          "Yes. We partner with commercial architects, workspace planners, and design studios via our <a href=\"/trade\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">trade partnership</a>, offering volume discounts and tailored custom sizing for corporate projects.",
        answerPlain:
          "Yes. We partner with commercial architects, workspace planners, and design studios via our trade partnership, offering volume discounts and tailored custom sizing for corporate projects.",
      },
    ],
  },

  "traditional-collections": {
    slug: "traditional-collections",
    name: "Traditional Wool Rugs",
    mainKeyword: "traditional wool rugs",
    metaTitle: "Traditional Wool Rugs | Heritage Area Carpets | Knotiq",
    metaDescription:
      "Discover heirloom traditional wool rugs by Knotiq Rugs artisans. Persian medallions, tribal borders, and pure hand-knotted wool. Order handcrafted luxury.",
    introHtml:
      "Our heirloom <strong class=\"font-medium text-stone-900\">traditional wool rugs</strong> celebrate centuries of master craftsmanship, intricate Persian medallions, and storytelling tribal borders. Meticulously hand-knotted by Knotiq Rugs artisans, each carpet represents dozens of hours on manual looms using high-twist natural wool yarns. Built to mature with grace and outlive trends, these classic floor coverings anchor sophisticated living rooms and stately dining chambers. Pair them with our mastercrafted <a href=\"/category/hand-knotted-rugs\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">hand-knotted rugs</a> for unparalleled generational endurance.",
    buyingGuide: {
      heading: "The Collector's Guide to Traditional Heritage Carpets",
      sections: [
        {
          title: "Room Proportions and Medallion Centering",
          contentHtml:
            "When placing a central medallion rug in your dining or living room, align the central rosette directly beneath your chandelier or coffee table to honor the composition's formal symmetry. If standard dimensions leave borders awkwardly hidden, request made-to-measure sizing via our <a href=\"/customize-inquiry\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">custom rug inquiry</a>.",
        },
        {
          title: "Natural Wool Aging and Patina",
          contentHtml:
            "Unlike artificial fibres that degrade under sunlight, pure traditional wool rugs develop a gentle, lustrous patina as the years advance, deepening their character and visual prestige.",
        },
        {
          title: "Blending Heritage with Contemporary Living",
          contentHtml:
            "A heritage medallion carpet acts as an arresting focal point in a sleek minimalist interior, contrasting organic antique ornamentation against crisp white walls and smooth walnut furnishings.",
        },
        {
          title: "Caring for Handcrafted Knots",
          contentHtml:
            "Vacuum with the natural grain of the wool pile using light suction. Use rug pads underneath to prevent knot abrasion against hardwood flooring.",
        },
      ],
    },
    faqs: [
      {
        question: "Why do traditional wool rugs last for multiple generations?",
        answerHtml:
          "Genuine hand-knotted wool construction creates independent knot locks that do not unravel. Wool's natural lanolin protects fibres from friction, allowing the carpet to withstand decades of daily use.",
        answerPlain:
          "Genuine hand-knotted wool construction creates independent knot locks that do not unravel. Wool's natural lanolin protects fibres from friction, allowing the carpet to withstand decades of daily use.",
      },
      {
        question: "How can I tell the difference between hand-knotted and machine-made heritage rugs?",
        answerHtml:
          "Look at the underside. Handcrafted traditional rugs display the mirror image of the design with slight organic knot variations, while machine-made rugs have rigid plastic mesh backings and uniform stitch lines.",
        answerPlain:
          "Look at the underside. Handcrafted traditional rugs display the mirror image of the design with slight organic knot variations, while machine-made rugs have rigid plastic mesh backings and uniform stitch lines.",
      },
      {
        question: "What should I do if furniture leaves indentations on traditional pile?",
        answerHtml:
          "Gently rub an ice cube over the compressed wool fibres until damp, then blot dry and fluff the tufts upward with a soft brush or your fingertips.",
        answerPlain:
          "Gently rub an ice cube over the compressed wool fibres until damp, then blot dry and fluff the tufts upward with a soft brush or your fingertips.",
      },
      {
        question: "Do you supply heritage floor coverings for luxury hospitality or historic estates?",
        answerHtml:
          "Yes. We furnish boutique heritage hotels, luxury embassies, and residential properties with custom commissions and trade privileges through our <a href=\"/trade\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">artisan trade program</a>.",
        answerPlain:
          "Yes. We furnish boutique heritage hotels, luxury embassies, and residential properties with custom commissions and trade privileges through our artisan trade program.",
      },
    ],
  },

  "pebble-collections": {
    slug: "pebble-collections",
    name: "Pebble Rugs",
    mainKeyword: "pebble rugs",
    metaTitle: "Pebble Rugs | Tactile Stone Texture Wool Carpets | Knotiq",
    metaDescription:
      "Experience tactile pebble rugs handcrafted by Knotiq Rugs artisans. Organic stone-like wool bobbles bringing Scandinavian warmth to modern interiors.",
    introHtml:
      "Our tactile <strong class=\"font-medium text-stone-900\">pebble rugs</strong> evoke the soothing texture of riverbeds, smooth coastal stones, and serene Japanese zen sanctuaries. Handcrafted by Knotiq Rugs artisans, each carpet is shaped using raised, felted wool boules that deliver an invigorating massage underfoot. Designed for minimalist, Japandi, and Scandinavian sanctuaries, these organic floor coverings pair harmoniously with our <a href=\"/category/hand-loom-rugs\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">hand-loom rugs</a> to introduce grounding natural textures into modern, uncluttered homes.",
    buyingGuide: {
      heading: "Designing Mindful Sanctuaries with Textured Pebble Carpets",
      sections: [
        {
          title: "Zoning with Tactile Surfaces",
          contentHtml:
            "Textured pebble rugs create tactile sensory sanctuaries in private retreats—such as walk-in dressing areas, master suites, and wellness corners. For bespoke dimensions that perfectly frame your bedroom space, arrange tailored sizing via our <a href=\"/customize-inquiry\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">custom design service</a>.",
        },
        {
          title: "Felted Wool Bobble Construction",
          contentHtml:
            "Artisans hand-roll and tuft dense pure wool pellets into a strong cotton warp. The resulting texture is firm yet springy, providing continuous insulation and therapeutic arch support when walked upon barefoot.",
        },
        {
          title: "Styling with Organic and Earthy Palettes",
          contentHtml:
            "Combine pebble textures with lime-washed plaster walls, light oak cabinetry, and rough-hewn stone ceramics to create layered, wabi-sabi tactile depth without adding visual noise.",
        },
        {
          title: "Care for Raised Textured Yarns",
          contentHtml:
            "Vacuum gently using an upholstery attachment or flat suction nozzle without revolving bristles to preserve the integrity of individual felted nodules.",
        },
      ],
    },
    faqs: [
      {
        question: "Are pebble rugs comfortable to walk on without shoes?",
        answerHtml:
          "Extremely comfortable. The felted wool nodules gently compress under body weight, offering a therapeutic acupressure experience that relaxes tired feet while keeping cold floor surfaces insulated.",
        answerPlain:
          "Extremely comfortable. The felted wool nodules gently compress under body weight, offering a therapeutic acupressure experience that relaxes tired feet while keeping cold floor surfaces insulated.",
      },
      {
        question: "Can I place chairs or dining tables over pebble textured carpets?",
        answerHtml:
          "We recommend this textured style for lounge, reading, and bedroom zones. Due to their undulating raised texture, heavy table legs and wheeled desk chairs are best suited to flat weaves.",
        answerPlain:
          "We recommend this textured style for lounge, reading, and bedroom zones. Due to their undulating raised texture, heavy table legs and wheeled desk chairs are best suited to flat weaves.",
      },
      {
        question: "Do the raised wool pebbles come loose with regular foot traffic?",
        answerHtml:
          "No. Each wool pebble is individually anchored into the reinforced foundation backing by our artisans, ensuring high structural durability under standard residential use.",
        answerPlain:
          "No. Each wool pebble is individually anchored into the reinforced foundation backing by our artisans, ensuring high structural durability under standard residential use.",
      },
      {
        question: "Are custom colorways available for interior design and spa projects?",
        answerHtml:
          "Yes. We work closely with boutique wellness spaces, eco-resorts, and residential designers through our <a href=\"/trade\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">trade portal</a>, offering bespoke pebble diameters, custom shades, and volume terms.",
        answerPlain:
          "Yes. We work closely with boutique wellness spaces, eco-resorts, and residential designers through our trade portal, offering bespoke pebble diameters, custom shades, and volume terms.",
      },
    ],
  },

  "braided-collections": {
    slug: "braided-collections",
    name: "Braided Rugs",
    mainKeyword: "braided rugs",
    metaTitle: "Braided Rugs | Chunky Handwoven Natural Wool | Knotiq",
    metaDescription:
      "Shop handcrafted braided rugs by Knotiq Rugs artisans. Chunky woven textures, reversible flat piles, and natural wool durability for entryways and halls.",
    introHtml:
      "Our artisan <strong class=\"font-medium text-stone-900\">braided rugs</strong> offer honest craftsmanship, tactile chunky cordage, and laid-back rustic charm for today's busiest households. Hand-braided by Knotiq Rugs artisans from thick, durable natural wool strands, these reversible rugs withstand vigorous daily footsteps across hallways, kitchens, and sunrooms. Their flat, low-profile silhouette prevents door clearance issues, making them an ideal complement to our <a href=\"/category/flat-weave-rugs\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">flat-weave rugs</a> collection for timeless, relaxed living.",
    buyingGuide: {
      heading: "Practical Elegance: The Homeowner's Guide to Braided Floor Coverings",
      sections: [
        {
          title: "Corridors, Entrances, and Hallway Sizing",
          contentHtml:
            "Braided rugs are naturally suited to high-traffic pathways where durable performance is vital. Measure your corridor width and leave 4 to 6 inches of visible flooring along the walls. For exact long-runner measurements, request tailored dimensions through our <a href=\"/customize-inquiry\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">bespoke inquiry</a>.",
        },
        {
          title: "Reversible Construction Longevity",
          contentHtml:
            "Because our braided carpets are woven identically on both faces, you can flip them seasonally to evenly distribute surface wear and double the lifespan of your investment.",
        },
        {
          title: "Coastal, Farmhouse, and Casual Styling",
          contentHtml:
            "The chunky braided texture pairs effortlessly with whitewashed timbers, woven cane baskets, and relaxed slipcovered linen sofas, imparting organic coastal or modern farmhouse warmth.",
        },
        {
          title: "Everyday Cleaning and Spot Care",
          contentHtml:
            "Shake out loose soil outdoors periodically. Vacuum with suction along the concentric braid direction, and spot-clean with a damp cloth and mild wool solution.",
        },
      ],
    },
    faqs: [
      {
        question: "Do braided rugs catch underneath opening interior doors?",
        answerHtml:
          "Most braided designs sit between 8mm and 12mm in height, providing a flat, compact profile that slides smoothly beneath standard interior door clearances without catching.",
        answerPlain:
          "Most braided designs sit between 8mm and 12mm in height, providing a flat, compact profile that slides smoothly beneath standard interior door clearances without catching.",
      },
      {
        question: "Is an underlay pad necessary for braided carpets?",
        answerHtml:
          "Yes, we strongly recommend a non-slip rug pad beneath braided floor coverings on slick timber, laminate, or tile floors to prevent sliding and cushion the hand-stitched yarns.",
        answerPlain:
          "Yes, we strongly recommend a non-slip rug pad beneath braided floor coverings on slick timber, laminate, or tile floors to prevent sliding and cushion the hand-stitched yarns.",
      },
      {
        question: "Are Knotiq Rugs braided pieces woven with synthetic fillers?",
        answerHtml:
          "Never. Our artisans use genuine wool yarns throughout the braided core and outer wraps, ensuring natural elasticity, superior insulation, and genuine tactile substance.",
        answerPlain:
          "Never. Our artisans use genuine wool yarns throughout the braided core and outer wraps, ensuring natural elasticity, superior insulation, and genuine tactile substance.",
      },
      {
        question: "Can residential developers or hospitality buyers order custom braided runners?",
        answerHtml:
          "Yes. We supply architectural studios, coastal hotels, and developers with bespoke runner lengths, round braided formats, and commercial trade terms through our <a href=\"/trade\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">trade program</a>.",
        answerPlain:
          "Yes. We supply architectural studios, coastal hotels, and developers with bespoke runner lengths, round braided formats, and commercial trade terms through our trade program.",
      },
    ],
  },

  "animal-print-collections": {
    slug: "animal-print-collections",
    name: "Animal Print Rugs",
    mainKeyword: "animal print rugs",
    metaTitle: "Animal Print Rugs | Statement Wool Carpets | Knotiq",
    metaDescription:
      "Explore statement animal print rugs by Knotiq Rugs artisans. Handcrafted leopard and zebra motifs in plush pure wool for striking contemporary spaces.",
    introHtml:
      "Our captivating <strong class=\"font-medium text-stone-900\">animal print rugs</strong> inject bold glamour, sophisticated drama, and refined wildlife energy into modern interiors. Expertly hand-tufted by Knotiq Rugs artisans from premium wool yarns, each piece interprets classic leopard, cheetah, and zebra motifs through an elevated artisan lens. Whether styled in a dramatic private dressing salon or grounding a sleek living room, these eye-catching floor coverings coordinate effortlessly with our curated <a href=\"/category/hand-tufted-rugs\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">hand-tufted rugs</a> collection.",
    buyingGuide: {
      heading: "The Art of Bold Styling: Mastering Animal Print Floor Coverings",
      sections: [
        {
          title: "Proportion and Room Grounding",
          contentHtml:
            "An animal print carpet commands attention, so size it deliberately. A large area rug placed under the front legs of neutral sofas anchors the entire room. If your room features unusual alcoves or architectural angles, explore custom scales through our <a href=\"/customize-inquiry\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">bespoke commission service</a>.",
        },
        {
          title: "Pairing with Calm, Minimalist Furniture",
          contentHtml:
            "Balance fierce animal print rugs by keeping surrounding furniture clean, tailored, and quiet. Matte black metal frames, cognac leather, and warm cream textiles create a chic, high-end atmosphere.",
        },
        {
          title: "Hand-Tufted Wool Softness",
          contentHtml:
            "Unlike cheap printed synthetics, our animal print designs feature deeply dyed, individually tufted wool yarns that produce soft, tactile pile and rich optical depth that never looks flat.",
        },
        {
          title: "Maintaining Crisp Pattern Contrast",
          contentHtml:
            "Vacuum regularly using low suction to keep contrasting dark and light wool fibres sharp and free of surface dust. Blot spills immediately with a clean towel.",
        },
      ],
    },
    faqs: [
      {
        question: "Will an animal print carpet look too loud or overwhelming in my home?",
        answerHtml:
          "When paired with understated furniture and neutral walls, animal patterns act like a classic neutral texture. The natural organic spots add warmth and designer sophistication without clashing.",
        answerPlain:
          "When paired with understated furniture and neutral walls, animal patterns act like a classic neutral texture. The natural organic spots add warmth and designer sophistication without clashing.",
      },
      {
        question: "Are the animal print designs printed or tufted with colored yarn?",
        answerHtml:
          "Every spot, stripe, and shading nuance is hand-tufted using individually dyed wool yarns. This creates an authentic, luxurious texture with crisp motif edges that resist fading.",
        answerPlain:
          "Every spot, stripe, and shading nuance is hand-tufted using individually dyed wool yarns. This creates an authentic, luxurious texture with crisp motif edges that resist fading.",
      },
      {
        question: "What wood finishes work best with leopard or zebra print rugs?",
        answerHtml:
          "Warm walnuts, rich smoked oaks, and deep ebonized finishes pair magnificently with animal motifs, highlighting the organic golden and charcoal notes within the wool fibres.",
        answerPlain:
          "Warm walnuts, rich smoked oaks, and deep ebonized finishes pair magnificently with animal motifs, highlighting the organic golden and charcoal notes within the wool fibres.",
      },
      {
        question: "Do you offer animal print rugs for luxury retail and commercial projects?",
        answerHtml:
          "Yes. We collaborate with interior designers, boutique hospitality brands, and visual merchandisers through our <a href=\"/trade\" class=\"text-stone-900 underline underline-offset-4 font-medium hover:text-amber-800 transition-colors\">trade program</a>, providing custom coloration, bespoke dimensions, and designer discounts.",
        answerPlain:
          "Yes. We collaborate with interior designers, boutique hospitality brands, and visual merchandisers through our trade program, providing custom coloration, bespoke dimensions, and designer discounts.",
      },
    ],
  },
};

/**
 * Helper to fetch structured SEO data for a collection slug.
 */
export function getCollectionSeoData(slug: string): CollectionSeoData | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return COLLECTIONS_SEO_DATA[normalized] || null;
}
