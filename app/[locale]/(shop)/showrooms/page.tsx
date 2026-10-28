import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { MapPin, Clock, Phone, Navigation, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppointmentModal from "@/components/AppointmentModal";

import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

// TODO_CONFIRM: Showroom addresses and operating hours require owner confirmation before public indexing.
interface ShowroomsProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: ShowroomsProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/showrooms", locale);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "معارض السجاد الفاخر والمواعيد الخاصة | نوتيك راجز Knotiq Rugs" : "Luxury Rug Showrooms | Private Appointments | Knotiq Rugs";
  const description = isAr ? "تفضل بزيارة معارض وصالات عرض نوتيك راجز. احجز موعداً خاصاً لتجربة خامات السجاد اليدوي ومعاينة عينات الصوف والحرير." : "Visit our luxury rug showrooms and studio galleries. Schedule private viewing appointments to feel textures, inspect samples, and meet designers.";
  return {
    title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

// --- DUMMY DATA (Apne asli address yahan daal dena) ---
const showrooms = [
  {
    id: 1,
    city: "Bengaluru",
    name: "Knotiq Flagship Store",
    address: "12, Indiranagar 100ft Road, Near Domlur Flyover, Bengaluru, Karnataka 560008",
    phone: "+91 98765 43210",
    hours: "10:30 AM - 08:30 PM (Mon-Sun)",
    image: "https://images.unsplash.com/photo-1577416412292-747c6607f055?q=80&w=1000&auto=format&fit=crop", // Showroom ki photo
    mapUrl: "https://goo.gl/maps/example", // Google Maps Link
  },
  {
    id: 2,
    city: "Mumbai",
    name: "The Heritage Gallery",
    address: "Shop 4, Colaba Causeway, Opp. Cafe Mondegar, Mumbai, Maharashtra 400001",
    phone: "+91 99887 76655",
    hours: "11:00 AM - 09:00 PM (Closed on Tuesdays)",
    image: "https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=1000&auto=format&fit=crop",
    mapUrl: "https://goo.gl/maps/example",
  },
  {
    id: 3,
    city: "Bhadohi (Factory Outlet)",
    name: "The Loom House",
    address: "Gopiganj, Bhadohi, Uttar Pradesh 221303",
    phone: "+91 5414 223344",
    hours: "09:00 AM - 06:00 PM (Mon-Sat)",
    image: "https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=1000&auto=format&fit=crop",
    mapUrl: "https://goo.gl/maps/example",
  },
];

export default function ShowroomsPage() {
  return (
    <div className="bg-[#fafaf9] min-h-screen py-10 lg:py-32">
      
      {/* --- HERO SECTION --- */}
      <div className="relative h-[60vh] w-full">
        <Image
          src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=2000&auto=format&fit=crop"
          alt="Showroom Ambience"
          fill
          className="object-cover brightness-50"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-4xl md:text-6xl font-serif text-white mb-4 tracking-tight">
            Experience the Artistry
          </h1>
          <p className="text-stone-200 text-lg md:text-xl max-w-2xl font-light">
            Visit our galleries to feel the texture, see the true colors, and witness the craftsmanship of our rugs in person.
          </p>
        </div>
      </div>

      {/* --- SHOWROOM LIST --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-serif text-stone-900">Our Locations</h2>
          <div className="h-1 w-20 bg-stone-900 mx-auto mt-4 rounded-full" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {showrooms.map((store) => (
            <div 
              key={store.id} 
              className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-stone-100"
            >
              {/* Card Image */}
              <div className="relative h-64 overflow-hidden">
                <Image
                  src={store.image}
                  alt={store.name}
                  fill
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-stone-900 shadow-sm">
                  {store.city}
                </div>
              </div>

              {/* Card Content */}
              <div className="p-8 space-y-6">
                <div>
                  <h3 className="text-xl font-serif font-medium text-stone-900">{store.name}</h3>
                  <div className="mt-4 flex items-start gap-3 text-stone-600">
                    <MapPin className="h-5 w-5 shrink-0 text-stone-400 mt-1" />
                    <p className="text-sm leading-relaxed">{store.address}</p>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-stone-100">
                  <div className="flex items-center gap-3 text-stone-600">
                    <Clock className="h-4 w-4 shrink-0 text-stone-400" />
                    <span className="text-sm">{store.hours}</span>
                  </div>
                  <div className="flex items-center gap-3 text-stone-600">
                    <Phone className="h-4 w-4 shrink-0 text-stone-400" />
                    <span className="text-sm">{store.phone}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2">
                  <Link href={store.mapUrl} target="_blank">
                    <Button className="w-full bg-stone-900 hover:bg-stone-800 text-white transition-colors gap-2">
                      <Navigation className="h-4 w-4" />
                      Get Directions
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* --- APPOINTMENT CTA SECTION --- */}
      <div className="bg-stone-900 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <Calendar className="h-12 w-12 text-stone-400 mx-auto mb-4" />
          <h2 className="text-3xl md:text-4xl font-serif text-white">
            Book a Private Viewing
          </h2>
          <p className="text-stone-400 text-lg max-w-2xl mx-auto">
            Want a personalized experience? Schedule an appointment with our rug specialists for a one-on-one consultation at any of our showrooms.
          </p>
          <div className="pt-4">
          <AppointmentModal />
            {/* <Link href="/contact">
              <Button variant="outline" className="bg-transparent text-white border-white hover:bg-white hover:text-stone-900 text-lg px-8 py-6 h-auto transition-all">
                Schedule Appointment
              </Button>
            </Link> */}
          </div>
        </div>
      </div>

    </div>
  );
}