import * as React from "react";

export type IconProps = React.SVGProps<SVGSVGElement>;

export function IconBrandWhatsapp(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9" />
      <path d="M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1" />
    </svg>
  );
}

export function IconBrandPinterest(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <line x1="8" y1="20" x2="12" y2="11" />
      <path d="M10.7 14c.437 1.263 1.43 2 2.55 2c2.071 0 3.75 -1.554 3.75 -4a5 5 0 1 0 -9.7 1.7" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

export function IconBrandTiktok(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M21 7.917v4.034a9.948 9.948 0 0 1 -5 -1.951v4.5a6.5 6.5 0 1 1 -8 -6.326v4.326a2.5 2.5 0 1 0 4 2v-11.5h4.05a4.957 4.957 0 0 0 4.95 4.917z" />
    </svg>
  );
}

export function IconBrandSnapchat(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M16.882 7.842a4.882 4.882 0 0 0 -9.764 0c0 4.274 -.218 5.768 -2.018 6.643a.5 .5 0 0 0 -.1 .855c.613 .52 1.503 .86 2.378 .86c.64 0 1.25 -.19 1.764 -.48a5.2 5.2 0 0 0 2.858 .78c1.037 0 2.012 -.285 2.858 -.78c.514 .29 1.124 .48 1.764 .48c.875 0 1.765 -.34 2.378 -.86a.5 .5 0 0 0 -.1 -.855c-1.8 -1.1 -2.018 -2.369 -2.018 -6.643z" />
    </svg>
  );
}

export function IconBrandEtsy(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M8 8h8" />
      <path d="M8 12h5" />
      <path d="M8 16h8" />
      <path d="M8 8v8" />
    </svg>
  );
}

// Convenient aliases matching both Tabler naming and direct brand naming
export const WhatsApp = IconBrandWhatsapp;
export const Pinterest = IconBrandPinterest;
export const Tiktok = IconBrandTiktok;
export const Snapchat = IconBrandSnapchat;
export const Etsy = IconBrandEtsy;
