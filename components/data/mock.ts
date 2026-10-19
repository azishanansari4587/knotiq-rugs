// Interfaces definitions
export interface Category {
  id: number;
  name: string;
  image: string;
  link: string;
}

export interface NewArrival {
  id: number;
  title: string;
  description: string;
  image: string;
  hoverImage: string;
  link: string;
}

export interface TradeFeature {
  id: number;
  title: string;
  description: string;
}

export interface Project {
  id: number;
  title: string;
  designer: string;
  image: string;
  link: string;
}

export interface ExploreItem {
  id: number;
  title: string;
  description: string;
  image: string;
  link: string;
}

export interface HeroData {
  label: string;
  title: string;
  description: string;
  backgroundImage: string;
  shopLink: string;
  aboutLink: string;
}

export interface LinkItem {
  text: string;
  href: string;
}

export interface AboutData {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  links: LinkItem[];
}

export interface NavLinks {
  secondary: LinkItem[];
  primary: LinkItem[];
}

export interface SocialLink {
  name: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: LinkItem[];
}

export interface FooterData {
  columns: FooterColumn[];
  social: SocialLink[];
  copyright: string;
}

// Data Exports
export const categories: Category[] = [
  {
    id: 1,
    name: "Rugs",
    image:
      "https://images.unsplash.com/photo-1760519663238-6cfdf81416db?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwyfHxsdXh1cnklMjBydWdzfGVufDB8fHx8MTc2NTE5NjAyN3ww&ixlib=rb-4.1.0&q=85",
    link: "/collections/rugs",
  },
  {
    id: 2,
    name: "Wall Art",
    image:
      "https://images.unsplash.com/photo-1618220179428-22790b461013?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHwzfHxpbnRlcmlvciUyMGRlc2lnbnxlbnwwfHx8fDE3NjUxOTYwMzJ8MA&ixlib=rb-4.1.0&q=85",
    link: "/collections/wall-art",
  },
  {
    id: 3,
    name: "Pillows",
    image: "https://images.pexels.com/photos/1099816/pexels-photo-1099816.jpeg",
    link: "/collections/pillows",
  },
  {
    id: 4,
    name: "Throws",
    image:
      "https://images.unsplash.com/photo-1616046229478-9901c5536a45?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHwxfHxob21lJTIwZGVjb3J8ZW58MHx8fHwxNzY1MTk2MDM3fDA&ixlib=rb-4.1.0&q=85",
    link: "/collections/throws",
  },
  {
    id: 5,
    name: "Poufs & Floor Pillows",
    image: "https://images.pexels.com/photos/1080696/pexels-photo-1080696.jpeg",
    link: "/collections/poufs",
  },
];

export const newArrivals: NewArrival[] = [
  {
    id: 1,
    title: "The Madi Collection",
    description:
      "Colorful and modern, with eye-catching lines from Brigette Romanek × Loloi.",
    image:
      "https://images.unsplash.com/photo-1761933296164-38a1b6cf72e4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHw0fHxsdXh1cnklMjBydWdzfGVufDB8fHx8MTc2NTE5NjAyN3ww&ixlib=rb-4.1.0&q=85",
    hoverImage:
      "https://images.pexels.com/photos/7314476/pexels-photo-7314476.jpeg",
    link: "/collections/madi",
  },
  {
    id: 2,
    title: "The Romi Collection",
    description:
      "The bold and captivating showstopper from Brigette Romanek × Loloi.",
    image: "https://images.pexels.com/photos/6786958/pexels-photo-6786958.jpeg",
    hoverImage:
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHwxfHxpbnRlcmlvciUyMGRlc2lnbnxlbnwwfHx8fDE3NjUxOTYwMzJ8MA&ixlib=rb-4.1.0&q=85",
    link: "/collections/romi",
  },
  {
    id: 3,
    title: "The Monterrey Collection",
    description:
      "A next-level neutral with richly textural Soumak weave from Brigette Romanek × Loloi.",
    image:
      "https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHw0fHxpbnRlcmlvciUyMGRlc2lnbnxlbnwwfHx8fDE3NjUxOTYwMzJ8MA&ixlib=rb-4.1.0&q=85",
    hoverImage:
      "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg",
    link: "/collections/monterrey",
  },
  {
    id: 4,
    title: "Pillows",
    description:
      "Explore new livable lux throw pillows from Brigette Romanek x Loloi.",
    image: "https://images.pexels.com/photos/1090638/pexels-photo-1090638.jpeg",
    hoverImage:
      "https://images.unsplash.com/photo-1615874694520-474822394e73?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHw0fHxob21lJTIwZGVjb3J8ZW58MHx8fHwxNzY1MTk2MDM3fDA&ixlib=rb-4.1.0&q=85",
    link: "/collections/pillows-new",
  },
  {
    id: 5,
    title: "The Beckham Collection",
    description: "Subtle yet saturated with color.",
    image:
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHwxfHxpbnRlcmlvciUyMGRlc2lnbnxlbnwwfHx8fDE3NjUxOTYwMzJ8MA&ixlib=rb-4.1.0&q=85",
    hoverImage:
      "https://images.pexels.com/photos/7314476/pexels-photo-7314476.jpeg",
    link: "/collections/beckham",
  },
  {
    id: 6,
    title: "The Valentina Collection",
    description: "Organic lines, innovative texture.",
    image: "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg",
    hoverImage:
      "https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHw0fHxpbnRlcmlvciUyMGRlc2lnbnxlbnwwfHx8fDE3NjUxOTYwMzJ8MA&ixlib=rb-4.1.0&q=85",
    link: "/collections/valentina",
  },
];

export const tradeFeatures: TradeFeature[] = [
  {
    id: 1,
    title: "Trade Pricing",
    description:
      "We work hard to design great products at competitive prices. Open a trade account to easily see trade pricing and MSRP.",
  },
  {
    id: 2,
    title: "Easy Online Ordering",
    description:
      "Our website is intentionally built for trade features you need, like product availability, shipping costs, and tracking information.",
  },
  {
    id: 3,
    title: "Dedicated Sales Rep",
    description:
      "Our network of helpful reps are here to serve you. We'll connect you with the right person right away.",
  },
];

export const projects = [
  {
    id: 1,
    title: "The Oberoi Villa",
    designer: "Heritage Luxury",
    slug: "oberoi-villa",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1974&auto=format&fit=crop",
    // New: Rich Emerald Tone (Green)
    colorTheme: "bg-[#1a3c34] text-stone-100",
  },
  {
    id: 2,
    title: "Penthouse 54",
    designer: "Modern Minimalism",
    slug: "penthouse-54",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2053&auto=format&fit=crop",
    // New: Deep Charcoal Blue Tone
    colorTheme: "bg-[#232b38] text-stone-100",
  },
  {
    id: 3,
    title: "Berlin Loft",
    designer: "Industrial Chic",
    slug: "berlin-loft",
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=2070&auto=format&fit=crop",
    // New: Muted Earthy Terracotta/Brown Tone
    colorTheme: "bg-[#4a3b32] text-stone-100",
  },
  // Agar aur projects add karoge, to unko bhi alag rich colors dena.
  // Examples: bg-[#541e1b] (deep red), bg-[#3d3b1f] (olive dark)
];


export const exploreMore: ExploreItem[] = [
  {
    id: 1,
    title: "Request a Catalog",
    description: "The place to see—and order—our catalogs.",
    image:
      "https://images.unsplash.com/photo-1616046229478-9901c5536a45?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHwxfHxob21lJTIwZGVjb3J8ZW58MHx8fHwxNzY1MTk2MDM3fDA&ixlib=rb-4.1.0&q=85",
    link: "/catalog",
  },
  // {
  //   id: 2,
  //   title: "Visit a Showroom",
  //   description:
  //     "See the breadth of our assortment in one of our seven showrooms.",
  //   image: "https://images.pexels.com/photos/1090638/pexels-photo-1090638.jpeg",
  //   link: "/showrooms",
  // },
  {
    id: 3,
    title: "Find a Retailer",
    description:
      "Not a trade professional? We'll direct you to one of our many online and local dealers near you.",
    image:
      "https://images.unsplash.com/photo-1615874694520-474822394e73?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHw0fHxob21lJTIwZGVjb3J8ZW58MHx8fHwxNzY1MTk2MDM3fDA&ixlib=rb-4.1.0&q=85",
    link: "/how-to-buy",
  },
];

export const heroData: HeroData = {
  label: "NEW SEASON",
  title: "Knotiq Rugs",
  description:
    "Bold, soulful designs with a playful edge. Explore new rugs and pillows from the illustrious interior designer.",
  backgroundImage:
    "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHwxfHxpbnRlcmlvciUyMGRlc2lnbnxlbnwwfHx8fDE3NjUxOTYwMzJ8MA&ixlib=rb-4.1.0&q=85",
  shopLink: "/collections/brigette-romanek",
  aboutLink: "/about-collaboration",
};

export const aboutData: AboutData = {
  title: "There's More to Loloi",
  subtitle:
    "We often say that rugs are the foundation of a room. But there's more to it than that.",
  description:
    'As Loloi has grown in the past twenty years, we\'ve been fixated on the "more". It extends from our product offerings to our operations behind the scenes. From our collaborations to the pillars of our Love, Loloi corporate responsibility initiative. We take pride in working together to create thoughtfully layered homes and to leave the world a better place.',
  image: "https://images.pexels.com/photos/1099816/pexels-photo-1099816.jpeg",
  links: [
    { text: "More About Loloi", href: "/about" },
    { text: "How We Give", href: "/csr" },
  ],
};

export const navLinks: NavLinks = {
  secondary: [
    { text: "Trade Program", href: "/trade" },
    { text: "FAQ", href: "/faq" },
    // { text: "Contact", href: "/contact" },
    // { text: "About Us", href: "/about" },
    // { text: "Showrooms", href: "/showrooms" },
  ],
  primary: [
    { text: "Rugs", href: "/rugs" },
    { text: "Custom Rugs", href: "/customize-inquiry" },
    { text: "About Us", href: "/about" },
    { text: "Contact", href: "/contact" },
    // { text: "Pillows", href: "/category/pillows" },
    // { text: "Throws", href: "/category/throws" },
    // { text: "Wall Arts", href: "/category/wall-arts" },
    // { text: "Artisans", href: "/artisans" },
    // { text: "DoorMates", href: "/door-mates" },
    // { text: "Collaborations", href: "/collaborations" },
    // { text: "Inspiration", href: "/inspiration" },
  ],
};

export const footerData: FooterData = {
  columns: [
    {
      title: "Shop Rugs",
      links: [
        { text: "All Rugs", href: "/rugs" },
        { text: "Hand-Knotted Rugs", href: "/category/hand-knotted-rugs" },
        { text: "Hand-Tufted Rugs", href: "/category/hand-tufted-rugs" },
        { text: "Hand-Loom Rugs", href: "/category/hand-loom-rugs" },
        { text: "Flat-Weave Rugs", href: "/category/flat-weave-rugs" },
        { text: "Hand-Hooked Rugs", href: "/category/hand-hooked-rugs" },
      ],
    },
    {
      title: "Collaborations",
      links: [
        { text: "Amber Lewis", href: "/collections/amber-lewis" },
        { text: "Brigette Romanek", href: "/collections/brigette-romanek" },
        { text: "Chris Loves Julia", href: "/collections/chris-loves-julia" },
        { text: "Angela Rose", href: "/collections/angela-rose" },
      ],
    },
    {
      title: "About",
      links: [
        { text: "Our Story", href: "/about" },
        { text: "Careers", href: "/careers" },
        { text: "Press", href: "/press" },
        { text: "Contact Us", href: "/contact" },
      ],
    },
    {
      title: "Support",
      links: [
        { text: "How to Buy", href: "/how-to-buy" },
        { text: "Showrooms", href: "/showrooms" },
        { text: "Trade Program", href: "/trade" },
        { text: "FAQs", href: "/faqs" },
      ],
    },
  ],
  social: [
    { name: "Instagram", href: "https://instagram.com/knotiqrugs" },
    { name: "Pinterest", href: "https://pinterest.com/knotiqrugs" },
    { name: "Facebook", href: "https://facebook.com/knotiqrugs" },
  ],
  copyright: "© 2026 Knotiq Rugs. All rights reserved.",
};


import { DollarSign, ShoppingBag, Users, Package } from "lucide-react";

// --- STATS CARDS DATA ---
export const statsData = [
  {
    title: "Total Revenue",
    value: "$45,231.89",
    change: "+20.1% from last month",
    icon: DollarSign,
  },
  {
    title: "Total Orders",
    value: "+2350",
    change: "+180.1% from last month",
    icon: ShoppingBag,
  },
  {
    title: "Active Customers",
    value: "+12,234",
    change: "+19% from last month",
    icon: Users,
  },
  {
    title: "Products In Stock",
    value: "573",
    change: "+201 since last week",
    icon: Package,
  },
];

// --- REVENUE CHART DATA ---
export const revenueChartData = [
  { name: "Jan", total: Math.floor(Math.random() * 5000) + 1000 },
  { name: "Feb", total: Math.floor(Math.random() * 5000) + 1000 },
  { name: "Mar", total: Math.floor(Math.random() * 5000) + 1000 },
  { name: "Apr", total: Math.floor(Math.random() * 5000) + 1000 },
  { name: "May", total: Math.floor(Math.random() * 5000) + 1000 },
  { name: "Jun", total: Math.floor(Math.random() * 5000) + 1000 },
  { name: "Jul", total: Math.floor(Math.random() * 5000) + 1000 },
];

// --- RECENT ORDERS DATA ---
export const recentOrdersData = [
  {
    id: "ORD-001",
    customer: "Olivia Martin",
    email: "olivia.martin@email.com",
    amount: "$1,999.00",
    status: "Processing",
    date: "Today",
  },
  {
    id: "ORD-002",
    customer: "Jackson Lee",
    email: "jackson.lee@email.com",
    amount: "$3,500.00",
    status: "Shipped",
    date: "Today",
  },
  {
    id: "ORD-003",
    customer: "Isabella Nguyen",
    email: "isabella.nguyen@email.com",
    amount: "$450.00",
    status: "Delivered",
    date: "Yesterday",
  },
  {
    id: "ORD-004",
    customer: "William Kim",
    email: "will.kim@email.com",
    amount: "$1,200.00",
    status: "Processing",
    date: "Yesterday",
  },
  {
    id: "ORD-005",
    customer: "Sofia Davis",
    email: "sofia.davis@email.com",
    amount: "$899.00",
    status: "Cancelled",
    date: "Oct 23",
  },
];