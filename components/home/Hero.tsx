import React from "react";
import { getSettings } from "@/actions/settings";
import HeroClient from "./HeroClient";

export default async function Hero() {
  const result = await getSettings();
  const settings = result.data;

  // Prepare data for Client Component
  // Use DB data if available, otherwise fallback to reasonable defaults or empty strings
  const heroData = {
    backgroundImage: settings?.heroImageUrl || "/hero-placeholder.jpg",
    images: (settings?.heroImages as unknown as string[]) || [],
    label: "SPLENDID CARPETS", // Fixed label or add to settings if needed? User didn't ask for label in settings but maybe I should have?
    // Wait, heroTitle is like "LOLOI RUGS COLLECTION". Label is the small text above. 
    // In schema I didn't add label? Let's check schema.
    // Schema has: heroTitle, heroDescription.
    // User's mock data had: label, title, description.
    // I should probably map heroTitle ONLY to title.
    // Label might be hardcoded as "NEW ARRIVALS" or "HANDMADE COLLECTION" or I can add it to schema later.
    // For now, I will hardcode a default label or use a generic one, or map subtitle if I had one. 
    // I will use "SPLENDID CARPETS" as default label.
    title: settings?.heroTitle || "Timeless Elegance",
    description: settings?.heroDescription || "Discover our exclusive collection of hand-knotted rugs.",
    shopLink: settings?.heroButtonUrl || "/products",
    aboutLink: "/about", // Static for now, or add to settings? User request focused on Carousel.
    buttonText: settings?.heroButtonText || "SHOP NOW",
    buttonEnabled: settings?.heroButtonEnabled ?? true,
  };

  return <HeroClient data={heroData} />;
}
