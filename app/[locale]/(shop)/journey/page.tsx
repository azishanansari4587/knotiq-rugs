import type { Metadata } from "next";
import Link from "next/link";
import { Gloock, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { ArrowRight } from "lucide-react";

const gloock = Gloock({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-journey-display",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-journey-body",
});

const ibmMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-journey-mono",
});

import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

interface JourneyProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: JourneyProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/journey", locale);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "رحلة نوتيك راجز التراثية | تاريخ حياكة السجاد بأنوال بهادوهي | Knotiq Rugs" : "Artisanal Rug Heritage | Loom Craft Story | Knotiq Rugs";
  const description = isAr ? "اكتشف قصة نوتيك راجز وبدايتها بأنوال بهادوهي وصولاً لبيوت العالم الفاخرة. وتعرف على الحرفيين المتوارثين لحرفة السجاد اليدوي." : "Discover the story of Knotiq Rugs from Bhadohi traditional looms to global homes. Meet the master weavers behind our generational rug artistry.";
  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}


const rugTypes = [
  { title: "Hand-Knotted", desc: "Every knot tied by hand. The most durable and heirloom-grade rug, with the finest detail." },
  { title: "Hand-Tufted", desc: "Soft, plush and quicker to make. Ideal for custom designs and modern interiors." },
  { title: "Hand-Hooked", desc: "Loops of yarn hooked through the base by hand. Rich in texture, ideal for bold, playful designs." },
  { title: "Flat-weave", desc: "Reversible, lightweight and pile-free. Easy to clean and perfect for high-traffic spaces." },
  { title: "Hand-loom", desc: "Woven on traditional looms. Flat, textured and perfect for everyday living." },
  { title: "Power Loom", desc: "Consistent quality at scale. Great value for bulk and project orders." },
];

export default function JourneyPage() {
  return (
    <div
      className={`journey-wrapper ${gloock.variable} ${hanken.variable} ${ibmMono.variable} w-full overflow-hidden`}
    >
      <style>{`
        .journey-wrapper {
          --j-bg: #EDEFF3;
          --j-card: #F7F8FB;
          --j-fg: #161B3A;
          --j-muted: #4E5472;
          --j-ink: #2a835f;
          --j-madder: #B4372C;
          --j-saffron: #B57F0C;
          --j-line: #C5CBDC;
          --j-panel: #2a835f;
          --j-panel-fg: #EDEFF3;
          background-color: var(--j-bg);
          color: var(--j-fg);
          font-family: var(--font-journey-body), system-ui, -apple-system, sans-serif;
          font-size: 17px;
          line-height: 1.65;
        }

        :root.dark .journey-wrapper,
        .dark .journey-wrapper {
          --j-bg: #0E1230;
          --j-card: #151A42;
          --j-fg: #E8EAF3;
          --j-muted: #9EA5C8;
          --j-ink: #2a835f;
          --j-madder: #E0594B;
          --j-saffron: #E3B13A;
          --j-line: #2A3163;
          --j-panel: #2a835f;
          --j-panel-fg: #E8EAF3;
        }

        .journey-font-display {
          font-family: var(--font-journey-display), Georgia, serif;
          font-weight: 400;
          line-height: 1.1;
          text-wrap: balance;
        }

        .journey-mono {
          font-family: var(--font-journey-mono), ui-monospace, monospace;
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        /* Woven geometric border band */
        .journey-weave {
          height: 18px;
          width: 100%;
          background-color: var(--j-ink);
          background-image:
            linear-gradient(135deg, var(--j-madder) 25%, transparent 25%),
            linear-gradient(225deg, var(--j-madder) 25%, transparent 25%),
            linear-gradient(315deg, var(--j-madder) 25%, transparent 25%),
            linear-gradient(45deg, var(--j-madder) 25%, transparent 25%);
          background-size: 18px 18px;
          background-position: -9px 0, -9px 0, 0 0, 0 0;
        }

        /* Route diagram */
        .journey-route {
          margin-block: 8px 56px;
          border-block: 1px solid var(--j-line);
          padding-block: 24px;
        }
        .journey-route .arc {
          fill: none;
          stroke: var(--j-madder);
          stroke-width: 3;
          stroke-dasharray: 4 8;
          stroke-linecap: round;
        }
        .journey-route .node {
          fill: var(--j-bg);
          stroke: var(--j-ink);
          stroke-width: 4;
        }
        .journey-route .node.end {
          stroke: var(--j-madder);
        }
        .journey-route text {
          fill: var(--j-fg);
          font-family: var(--font-journey-body), sans-serif;
          font-size: 24px;
          font-weight: 600;
        }
        .journey-route text.sub {
          fill: var(--j-muted);
          font-family: var(--font-journey-mono), monospace;
          font-size: 15px;
          font-weight: 500;
          letter-spacing: 0.12em;
        }

        /* Continuous thread story rail */
        .journey-story {
          position: relative;
          display: grid;
          gap: 52px;
          padding-left: 36px;
        }      
        .journey-story::before {
          content: "";
          position: absolute;
          left: 7px;
          top: 8px;
          bottom: 8px;
          width: 2px;
          background: repeating-linear-gradient(
            to bottom,
            var(--j-madder) 0 8px,
            transparent 8px 14px
          );
        }
        .journey-chapter {
          position: relative;
          display: grid;
          gap: 10px;
          max-width: 65ch;
        }
        .journey-chapter::before {
          content: "";
          position: absolute;
          left: -36px;
          top: 6px;
          width: 16px;
          height: 16px;
          background: var(--j-bg);
          border: 3px solid var(--j-ink);
          border-radius: 50%;
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .journey-chapter:hover::before {
          transform: scale(1.2);
        }
        .journey-chapter.now::before {
          border-color: var(--j-madder);
          background: var(--j-madder);
        }

        /* Swatches textures */
        .sw-knotted {
          background-image: radial-gradient(circle at 50% 50%, var(--j-madder) 0 3px, transparent 3.5px);
          background-size: 14px 14px;
        }
        .sw-tufted {
          background-image:
            radial-gradient(circle at 50% 50%, var(--j-saffron) 0 5px, transparent 5.5px),
            radial-gradient(circle at 0 0, var(--j-madder) 0 5px, transparent 5.5px);
          background-size: 12px 12px;
        }
        .sw-loom {
          background-image: repeating-linear-gradient(
            90deg,
            var(--j-madder) 0 3px,
            transparent 3px 8px,
            var(--j-saffron) 8px 10px,
            transparent 10px 16px
          );
        }
        .sw-flat {
          background-image:
            repeating-linear-gradient(0deg, var(--j-madder) 0 8px, transparent 8px 16px),
            repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0 6px, transparent 6px 12px);
        }
        .sw-hooked {
          background-image:
            radial-gradient(circle at 50% 50%, transparent 0 4px, var(--j-saffron) 4.5px 7px, transparent 7.5px),
            radial-gradient(circle at 50% 50%, var(--j-madder) 0 2px, transparent 2.5px);
          background-size: 18px 18px;
        }
      `}</style>

      {/* Top woven border */}
      <div className="journey-weave" aria-hidden="true" />

      <main className="max-w-[1020px] mx-auto px-5 sm:px-8 py-10 md:py-16">
        {/* Header Hero */}
        <header className="py-8 md:py-14 grid gap-5">
          <p className="journey-mono text-[var(--j-madder)] font-semibold tracking-widest">
            Knotiq Rugs &middot; Since 2005
          </p>
          <h1 className="journey-font-display text-4xl sm:text-6xl md:text-7xl lg:text-[5rem] text-[var(--j-fg)] tracking-tight leading-[1.08] max-w-[15ch]">
            It began with one loom in one small room.
          </h1>
          <p className="text-lg md:text-xl text-[var(--j-muted)] max-w-[48ch] leading-relaxed">
            The journey of Knotiq Rugs: from a small town in India to Dubai, and to floors around the world.
          </p>
        </header>

        {/* Route Illustration Map */}
        <figure className="journey-route my-4 md:my-10" aria-label="Route from Bhadohi, India to Dubai, UAE">
          <svg viewBox="0 0 800 230" role="img" className="w-full h-auto block select-none">
            <title>Route from Bhadohi, India to Dubai, UAE</title>
            <path className="arc" d="M110 160 C 300 10, 520 10, 690 100" />
            <circle className="node" cx="110" cy="160" r="11" />
            <circle className="node end" cx="690" cy="100" r="11" />
            <text x="110" y="198" textAnchor="start">
              Bhadohi, India
            </text>
            <text className="sub" x="110" y="222" textAnchor="start">
              2005
            </text>
            <text x="690" y="70" textAnchor="end">
              Dubai, UAE
            </text>
            <text className="sub" x="690" y="140" textAnchor="end" dy="24">
              TODAY
            </text>
          </svg>
        </figure>

        {/* Chronological Timeline Story */}
        <section className="journey-story" aria-label="Our heritage story">
          <article className="journey-chapter">
            <p className="journey-mono text-[var(--j-saffron)] font-medium">2005</p>
            <h2 className="journey-font-display text-2xl sm:text-3xl md:text-4xl text-[var(--j-fg)]">
              A small room in a small town
            </h2>
            <p className="text-[var(--j-fg)]">
              My father did not start with a factory, a brand or a plan on paper. He started with a small space, a
              few threads and the belief that good work gets noticed, even from a place most people had never heard
              of.
            </p>
            <p className="text-[var(--j-muted)]">
              The room was tight and the days were long. He sat at the loom himself, and every rug that left that
              room carried his name and his word.
            </p>
          </article>

          <article className="journey-chapter">
            <p className="journey-mono text-[var(--j-saffron)] font-medium">The early years</p>
            <h2 className="journey-font-display text-2xl sm:text-3xl md:text-4xl text-[var(--j-fg)]">
              Learning with our hands
            </h2>
            <p className="text-[var(--j-fg)]">
              Weavers and tufters joined him, one by one. Many of them learned the craft from their own fathers, and
              they brought that patience into the room. Soon it felt less like a workshop and more like a family
              sitting down to work together.
            </p>
            <p className="text-[var(--j-muted)]">
              We learned that a rug is never only wool and cotton. It is months of attention, passed from hand to hand
              until it is ready to be walked on.
            </p>
          </article>

          <article className="journey-chapter">
            <p className="journey-mono text-[var(--j-saffron)] font-medium">Growing the craft</p>
            <h2 className="journey-font-display text-2xl sm:text-3xl md:text-4xl text-[var(--j-fg)]">
              One skill became every skill
            </h2>
            <p className="text-[var(--j-fg)]">
              Hand-tufted came first. Then hand-knotted, handloom, flat-weave and hand-hooked. Each craft asked for
              different hands, different patience and a different rhythm. We learned all of them, because our buyers
              asked for more than one kind of beauty.
            </p>
            <p className="text-[var(--j-muted)]">
              Today the same family stands behind every type of rug we make.
            </p>
          </article>

          <article className="journey-chapter">
            <p className="journey-mono text-[var(--j-saffron)] font-medium">Beyond the town</p>
            <h2 className="journey-font-display text-2xl sm:text-3xl md:text-4xl text-[var(--j-fg)]">
              The first rug that crossed the sea
            </h2>
            <p className="text-[var(--j-fg)]">
              The day a rug left our town for another country, the whole workshop stopped to watch it go. Something our
              hands had made was going to a home we would never see. We felt proud and a little nervous, and we wanted
              the next one to be even better.
            </p>
            <p className="text-[var(--j-muted)]">
              That feeling still decides how we inspect every rug before it ships.
            </p>
          </article>

          <article className="journey-chapter now">
            <p className="journey-mono text-[var(--j-saffron)] font-medium">Dubai</p>
            <h2 className="journey-font-display text-2xl sm:text-3xl md:text-4xl text-[var(--j-fg)]">
              A new home for an old craft
            </h2>
            <p className="text-[var(--j-fg)]">
              From one room in Bhadohi to Dubai, a city where the world does business. We chose it because our rugs
              deserve a door that opens to every continent. The looms still stand where they always did, and our
              people still make every rug by hand.
            </p>
            <p className="text-[var(--j-muted)]">
              Knotiq Rugs now serves designers, hotels, retailers and homes worldwide, as a manufacturer you can speak
              to directly.
            </p>
          </article>
        </section>

        {/* Highlight Quote */}
        <blockquote className="my-14 md:my-20 pl-6 py-6 border-l-[6px] border-[var(--j-madder)] journey-font-display text-2xl sm:text-3xl md:text-4xl text-[var(--j-fg)] leading-snug">
          &ldquo;My father started with a small room. We carry it with us to every rug we make.&rdquo;
        </blockquote>

        {/* Crafts & Manufacturing Section */}
        <section className="py-8 md:py-14 grid gap-8" aria-labelledby="crafts-title">
          <div>
            <p className="journey-mono text-[var(--j-madder)] font-semibold mb-2">What we manufacture</p>
            <h2
              id="crafts-title"
              className="journey-font-display text-3xl sm:text-4xl md:text-5xl text-[var(--j-fg)] max-w-[20ch]"
            >
              Every kind of hand-made rug, under one roof.
            </h2>
            <p className="mt-3 text-[var(--j-muted)] max-w-[58ch]">
              We make each type ourselves, in our own workshop, to your size, colour and design. One manufacturer,
              five crafts.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rugTypes.map((t) => (
              <div key={t.title} className="bg-white border border-stone-200 p-8 hover:shadow-lg transition-shadow">
                <h3 className="font-serif text-2xl text-stone-900 mb-3">{t.title}</h3>
                <p className="text-stone-600 font-light leading-relaxed">{t.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Closing CTA Banner */}
      <section className="bg-[var(--j-panel)] text-[var(--j-panel-fg)] py-16 px-6 sm:px-10">
        <div className="max-w-[1020px] mx-auto grid gap-6">
          <p className="journey-mono text-[var(--j-saffron)] font-medium">
            Made in India &middot; Shipped worldwide
          </p>
          <h2 className="journey-font-display text-3xl sm:text-5xl md:text-6xl max-w-[22ch] leading-tight">
            Let us make the next chapter with you.
          </h2>
          <p className="max-w-[54ch] opacity-90 text-base sm:text-lg leading-relaxed">
            Tell us your size, your style and your quantity. We will reply with samples, pricing and timelines straight
            from the people who make the rugs.
          </p>
          <div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 bg-[var(--j-panel-fg)] text-[var(--j-panel)] font-semibold px-7 py-3.5 border-2 border-[var(--j-panel-fg)] transition-all duration-200 hover:bg-transparent hover:text-[var(--j-panel-fg)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--j-saffron)]"
            >
              <span>Talk to Knotiq Rugs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom woven border */}
      <div className="journey-weave" aria-hidden="true" />
    </div>
  );
}
