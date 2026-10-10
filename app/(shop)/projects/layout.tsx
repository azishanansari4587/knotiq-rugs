import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interior Design Projects | Luxury Rug Spaces | Knotiq Rugs",
  description:
    "Explore stunning residential villas and hospitality projects styled with Knotiq Rugs. See how leading interior designers style bespoke carpets.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/projects",
  },
};

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
