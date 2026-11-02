import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Sparkles, Mail, ShieldCheck, HeartHandshake, Compass, Layers } from "lucide-react";
import Newsletter from "@/components/layout/Newsletter";
import { SITE_URL } from "@/lib/seo";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";

  const title = isAr
    ? "النشرة الدورية الحصرية | كوتيك رغز"
    : "The Atelier Journal & Lookbook Dispatch | Knotiq Rugs";

  const description = isAr
    ? "انضم إلى نشرة كوتيك رغز للحصول على معاينات مسبقة للمنسوجات اليدوية، وأدلة التنسيق المعماري، وأسرار العناية بالسجاد الفاخر."
    : "Subscribe to the Knotiq Rugs atelier journal. Receive private previews of newly sheared one-of-a-kind carpets, architectural lookbooks, and fiber care guides.";

  const canonicalUrl = `${SITE_URL}/${locale}/newsletter`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: `${SITE_URL}/en/newsletter`,
        ar: `${SITE_URL}/ar/newsletter`,
        "x-default": `${SITE_URL}/newsletter`,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Knotiq Rugs",
      type: "website",
    },
  };
}

export default async function NewsletterPage({ params }: PageProps) {
  const { locale } = await params;
  const isAr = locale === "ar";

  const pillars = [
    {
      icon: Compass,
      title: isAr ? "معاينات الأنوال الحصرية" : "Private Loom Previews",
      desc: isAr
        ? "أول من يشاهد القطع الجديدة بعد قصها وغسلها يدوياً في بهادوهي، قبل عرضها للعامة."
        : "First look at newly sheared and washed one-of-a-kind carpets before public exhibition release.",
    },
    {
      icon: Layers,
      title: isAr ? "كتالوجات التنسيق المعماري" : "Architectural Lookbooks",
      desc: isAr
        ? "أدلة فصلية لتنسيق نسب السجاد مع المساحات السكنية الراقية والمشاريع الفندقية."
        : "Quarterly design guides detailing rug scale, directional pile reflection, and architectural spacing.",
    },
    {
      icon: HeartHandshake,
      title: isAr ? "يوميات كبار الحرفيين" : "Generational Master Journals",
      desc: isAr
        ? "توثيق حي لأحواض الصباغة الطبيعية وحياكة العقد وسرديات الحرف المتوارثة."
        : "Direct documentation of heritage vegetable dye pots, wool carding, and generational knotting lore.",
    },
    {
      icon: ShieldCheck,
      title: isAr ? "خصوصية تامة بدون إزعاج" : "Zero-Spam Quiet Cadence",
      desc: isAr
        ? "إرسال مدروس ومحدد، مع إمكانية تعديل وتيرة الاستلام أو إلغاء الاشتراك بنقرة واحدة."
        : "Curated, low-frequency dispatches. Customize your topics, pause anytime, or unsubscribe with one click.",
    },
  ];

  return (
    <div className="bg-[#FAF7F2] min-h-screen text-[#1F1B16] font-sans">
      {/* Editorial Hero Header */}
      <div className="pt-24 pb-16 px-6 max-w-4xl mx-auto text-center space-y-4">
        <span className="text-[11px] font-semibold tracking-[0.25em] uppercase text-[#A88A4E] inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#A88A4E]" />
          {isAr ? "مجلة الورشة والتصميم" : "The Atelier Journal"}
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#1F1B16] font-normal leading-[1.1]">
          {isAr ? (
            <>
              سرديات الحياكة والتصميم، <br className="hidden sm:inline" />
              <span className="italic font-serif text-[#5F574D]">مباشرة من بهادوهي</span>
            </>
          ) : (
            <>
              A chronicle of loom and space, <br className="hidden sm:inline" />
              <span className="italic font-serif text-[#5F574D]">delivered with distinction</span>
            </>
          )}
        </h1>
        <p className="text-sm sm:text-base text-[#5F574D] max-w-xl mx-auto leading-relaxed pt-2">
          {isAr
            ? "انضم إلى نخبة مقتني السجاد اليدوي ومصممي الديكور الداخلي حول العالم. نشاركك أسرار الحرفة وتفاصيل المنسوجات بعيداً عن الصخب التجاري."
            : "An invitation for discerning homeowners, architects, and collectors. Pure textile scholarship, private archive releases, and seasonal lookbooks."}
        </p>
      </div>

      {/* Main Interactive Signup Component */}
      <div className="max-w-4xl mx-auto px-6 pb-20">
        <Newsletter source="DEDICATED_LANDING_PAGE" className="rounded-xs border border-[#E2D9CB] shadow-xs" />
      </div>

      {/* Value Pillars Grid */}
      <div className="max-w-5xl mx-auto px-6 pb-28">
        <div className="text-center mb-12">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1F1B16] font-normal">
            {isAr ? "التزامنا تجاه صندوق بريدك" : "Our Editorial Covenant"}
          </h2>
          <p className="text-xs sm:text-sm text-[#5F574D] mt-1">
            {isAr ? "رسائل ذات قيمة فنية وتصميمية حقيقية، بدون إعلانات متكررة." : "Honest provenance, museum-grade scholarship, zero filler."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {pillars.map((item, idx) => (
            <div
              key={idx}
              className="p-6 bg-[#FFFFFF] border border-[#E2D9CB] rounded-xs space-y-3 shadow-2xs hover:border-[#1F1B16]/40 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-[#F2ECE2] text-[#1B2A41] flex items-center justify-center">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-medium text-[#1F1B16]">
                {item.title}
              </h3>
              <p className="text-xs text-[#5F574D] leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

