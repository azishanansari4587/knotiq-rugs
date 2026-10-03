/* eslint-disable @typescript-eslint/no-explicit-any */
import { Phone, MapPin, Mail, Instagram, Facebook, Linkedin } from "lucide-react";
import { IconBrandWhatsapp as WhatsApp, IconBrandTiktok as Tiktok, IconBrandSnapchat as Snapchat, IconBrandEtsy as Etsy, IconBrandPinterest as Pinterest } from "@tabler/icons-react";
import Link from "next/link";

export default function ContactInfo() {
  return (
    <div className="space-y-12 h-full">
      {/* Call Section */}
      <div className="group">
        <div className="flex items-center gap-3 mb-3">
          <Phone className="w-5 h-5 text-stone-400 group-hover:text-stone-900 transition-colors" />
          <h3 className="font-serif text-xl text-stone-900">Call Us</h3>
        </div>
        <div className="pl-8">
          <a 
            href="tel:972-585-5703" 
            className="text-lg font-medium text-stone-900 hover:text-stone-600 transition-colors border-b border-transparent hover:border-stone-600 inline-block"
          >
            + 971-585-5703
          </a>
          <p className="text-sm text-stone-500 mt-2 font-light tracking-wide">
            Monday — Friday<br/>
            8am — 6pm CST
          </p>
        </div>
      </div>

      {/* Email Section */}
      <div className="group">
        <div className="flex items-center gap-3 mb-3">
          <Mail className="w-5 h-5 text-stone-400 group-hover:text-stone-900 transition-colors" />
          <h3 className="font-serif text-xl text-stone-900">Email Us</h3>
        </div>
        <div className="pl-8">
          <a 
            href="mailto:info@knotiqrugs.com" 
            className="text-lg font-medium text-stone-900 hover:text-stone-600 transition-colors border-b border-transparent hover:border-stone-600 inline-block"
          >
            info@knotiqrugs.com
          </a>
          <p className="text-sm text-stone-500 mt-2 font-light tracking-wide">
            We reply within 24 hours.
          </p>
        </div>
      </div>

      {/* Office Address */}
      <div className="group">
        <div className="flex items-center gap-3 mb-3">
          <MapPin className="w-5 h-5 text-stone-400 group-hover:text-stone-900 transition-colors" />
          <h3 className="font-serif text-xl text-stone-900">Office Address</h3>
        </div>
        <address className="pl-8 not-italic text-stone-600 leading-relaxed font-light">
          C1 Building Business district, Ajman Fee Zone, Ajman UAE
          <br />
          Bhaodhi-Mirzapur, Uttar Pradesh, INDIA
        </address>
      </div>

      {/* Social Links */}
      <div className="pt-8 border-t border-stone-200">
        <h3 className="font-serif text-xl text-stone-900 mb-6">Follow Us</h3>
        <div className="grid grid-cols-4 gap-4 w-fit">
          <SocialLink href="#" icon={Instagram} />
          <SocialLink href="#" icon={Facebook} />
          <SocialLink href="#" icon={Linkedin} />
          <SocialLink href="#" icon={WhatsApp} />
          <SocialLink href="#" icon={Tiktok} />
          <SocialLink href="#" icon={Etsy} />
          <SocialLink href="#" icon={Pinterest} />
          <SocialLink href="#" icon={Snapchat} />
        </div>
      </div>
    </div>
  );
}

// Helper Component for Social Icons
function SocialLink({ href, icon: Icon }: { href: string; icon: any }) {
  return (
    <Link 
      href={href}
      className="w-10 h-10 flex items-center justify-center rounded-full border border-stone-200 text-stone-500 hover:text-white hover:bg-stone-900 hover:border-stone-900 transition-all duration-300"
    >
      <Icon className="w-4 h-4" />
    </Link>
  );
}