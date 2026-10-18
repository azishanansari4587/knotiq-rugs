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
    label: "KNOTIQ RUGS",
    title: settings?.heroTitle || "Timeless Elegance",
    description:
      settings?.heroDescription ||
      "Hand-knotted, hand-tufted, and hand-loomed rugs handcrafted by master artisans in Bhadohi.",
    shopLink: settings?.heroButtonUrl || "/products",
    aboutLink: "/about", // Static for now, or add to settings? User request focused on Carousel.
    buttonText: settings?.heroButtonText || "SHOP NOW",
    buttonEnabled: settings?.heroButtonEnabled ?? true,
  };

  return <HeroClient data={heroData} />;
}
