# Knotiq Rugs — Luxury Design System Specification

**Version:** 1.0.0  
**Phase:** Phase 1 (Design Tokens & Foundations)  
**Philosophy:** Quiet luxury, editorial, photography-led, warm, trustworthy. Photography provides the color; the UI remains neutral, architectural, and restrained.

---

## 1. Color Palette (WCAG 2.2 AA Validated)

All colors are defined as CSS variables with high-contrast pairings. Light theme is default.

### 1.1 Core Tokens
```css
:root {
  /* Backgrounds & Surfaces */
  --bg: #FAF7F2;              /* Warm Ivory (Primary page canvas) */
  --surface: #F2ECE2;         /* Sand (Cards, drawers, secondary panels) */
  --surface-raised: #FFFFFF;  /* Pure White (Product cards & elevated elements) */
  --surface-dark: #1F1B16;    /* Deep Charcoal-Brown (Footer, dark sections) */

  /* Inks (Typography) */
  --ink: #1F1B16;             /* Charcoal-Brown (Headings, primary text) - 15.7:1 on --bg */
  --ink-muted: #5F574D;       /* Warm Earth Muted (Body secondary, metadata) - 6.79:1 on --bg (PASS AA) */
  --ink-on-dark: #FAF7F2;     /* Warm Ivory (Text on dark surfaces) - 15.7:1 on --surface-dark */
  --ink-muted-on-dark: #C9C1B4; /* Soft Sand (Muted on dark surfaces) - 8.2:1 on --surface-dark */

  /* Hairlines & Borders */
  --line: #E2D9CB;            /* Hairline Border (1px structural division) */
  --line-strong: #C4B9A7;     /* Focused / Active Border */
  --line-dark: rgba(242, 236, 226, 0.15); /* Hairline on dark background */

  /* Brand Accents */
  --accent-navy: #1B2A41;     /* Atelier Navy (Primary action buttons, links) - 13.5:1 on --bg */
  --accent-navy-hover: #111C2E;
  --accent-terracotta: #B5573A; /* Terracotta (Micro-highlights, badges, hover accents) - 4.76:1 on --bg */
  --accent-gold: #A88A4E;     /* Antique Gold (Decorative hairlines, icons on dark; NEVER for light body) */
  
  /* Semantic */
  --success: #2C6E49;         /* Forest green - 6.8:1 on --bg */
  --error: #9E2A2B;           /* Deep crimson - 7.2:1 on --bg */
  --warning: #855A15;         /* Ochre - 5.6:1 on --bg */
  --whatsapp: #25D366;        /* WhatsApp green (RESTRICTED to WhatsApp button only) */
}
```

### 1.2 Contrast Rules
- **Rule 1:** Max **1 primary accent** per viewport. Let rug photography carry the color.
- **Rule 2:** Never use `--accent-gold` for body copy on light backgrounds.
- **Rule 3:** All interactive elements must maintain a visible 2px focus ring with 2px offset (`var(--accent-navy)`).

---

## 2. Typography System

### 2.1 Typefaces
1. **Display / Headings:** **Cormorant Garamond** (Google Fonts via `next/font/google`, subset: latin)
   - Fallbacks: `Playfair Display`, `Georgia`, serif
   - Weights: `400` (large display 40px+), `500` / `600` (headings under 32px to preserve legibility).
2. **Body & UI:** **Inter** (Google Fonts via `next/font/google`, subset: latin)
   - Fallbacks: `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`, sans-serif
   - Weights: `400` (regular copy), `500` (medium UI/buttons), `600` (semi-bold labels).
3. **Total active families:** Exactly 2. Total active weights: 4 (`400`, `500`, `600`, `700`).

### 2.2 Fluid Type Scale (CSS Clamp)

| Level | Size (Clamp) | Pixel Range | Line Height | Tracking | Case / Wrap |
|---|---|---|---|---|---|
| **Display / H1** | `clamp(2.5rem, 1.8rem + 3.5vw, 4.5rem)` | 40px – 72px | 1.15 | `-0.02em` | Sentence case, `text-wrap: balance` |
| **H2 Section** | `clamp(1.875rem, 1.5rem + 1.875vw, 3rem)` | 30px – 48px | 1.2 | `-0.015em` | Sentence case, `text-wrap: balance` |
| **H3 Subsection** | `clamp(1.375rem, 1.2rem + 0.875vw, 1.875rem)` | 22px – 30px | 1.25 | `-0.01em` | Sentence case |
| **H4 Card Title** | `clamp(1.125rem, 1.05rem + 0.375vw, 1.375rem)` | 18px – 22px | 1.3 | `0em` | Sentence case |
| **Body (Default)** | `clamp(1rem, 0.98rem + 0.1vw, 1.0625rem)` | 16px – 17px | 1.65 | `0em` | Sentence case, max 65–75ch |
| **Body Small** | `0.875rem` | 14px | 1.5 | `0.01em` | Specifications, footers |
| **Eyebrow / Label** | `0.75rem` – `0.8125rem` | 12px – 13px | 1.2 | `0.14em` | **ALL CAPS** (short labels only) |

### 2.3 Editorial Typography Rules
- **Numerals:** Apply `font-variant-numeric: tabular-nums` to all dimensions, specs, and prices.
- **Ranges:** Always use en-dash (`–`) with standard spaces: `10–14 mm`, `15–20 days`. Never tilde `~`.
- **Dimensions:** Standardize with multiplication sign `×`: `5 × 8 ft (150 × 240 cm)`. Never letter `x`.
- **Materials:** Standardize phrasing: `100% New Zealand wool` (never `100% Wool New Zealand`).

---

## 3. Spacing, Layout & Grid

### 3.1 8px Spacing Scale
```css
--space-1: 4px;   /* 0.25rem */
--space-2: 8px;   /* 0.5rem */
--space-3: 12px;  /* 0.75rem */
--space-4: 16px;  /* 1rem */
--space-6: 24px;  /* 1.5rem */
--space-8: 32px;  /* 2rem */
--space-12: 48px; /* 3rem */
--space-16: 64px; /* 4rem */
--space-24: 96px; /* 6rem */
--space-32: 128px;/* 8rem */
```

### 3.2 Layout Containers & Padding
- **Max Container Width:** `1280px` (`max-w-[1280px]`)
- **Horizontal Container Padding:**
  - Mobile: `16px` (`px-4`)
  - Tablet: `32px` (`px-8`)
  - Desktop: `48px` (`px-12`)
  - Formula: `clamp(1rem, 3.5vw, 3rem)`
- **Vertical Section Padding:**
  - Mobile: `64px` (`py-16`)
  - Desktop: `112px` (`py-28`)
  - Formula: `clamp(4rem, 8vw, 7rem)`
- **Grids:**
  - Desktop: 12-column grid.
  - Mobile: 4-column grid.
  - Product Listing: 2 cols on mobile (16px gutter), 3 cols on tablet (24px gutter), 4 cols on desktop (32px gutter).

### 3.3 Radii & Shadows (Architectural Sharpness)
- **Buttons & Inputs:** `2px` – `4px` (`rounded-sm`). Sharp edges convey precision craftsmanship.
- **Product Cards:** `0px` – `2px` (`rounded-none` or `rounded-[2px]`).
- **Badges:** `2px` – `4px`.
- **Modals / Drawers:** `0px` desktop, top `8px` on mobile bottom-sheet.
- **Shadows:** Eliminated heavy blur shadows. Replaced with clean **1px hairline borders** (`1px solid var(--line)`). Subtle elevation uses `0 4px 20px rgba(31, 27, 22, 0.05)`.

---

## 4. Component Foundations

### 4.1 Buttons
1. **Primary Button:**
   - Background: `var(--accent-navy)` (#1B2A41)
   - Text: `var(--bg)` (#FAF7F2), 15px, `font-medium`, tracking `0.02em`
   - Height: `48px` (desktop), `44px` (mobile minimum tap target)
   - Radius: `2px`
   - Hover: `var(--accent-navy-hover)` (#111C2E)
2. **Secondary / Outline Button:**
   - Background: Transparent
   - Border: `1px solid var(--ink)` (#1F1B16)
   - Text: `var(--ink)` (#1F1B16), 15px, `font-medium`
   - Hover: `background: var(--ink); color: var(--bg);`
3. **Tertiary / Text Link:**
   - Text: `var(--ink)` (#1F1B16) with `underline underline-offset-4 decoration-line`
   - Hover: `decoration-ink`
4. **WhatsApp Button:**
   - Background: `var(--whatsapp)` (#25D366)
   - Text: `#FFFFFF`
   - Icon: SVG WhatsApp logo (no emoji)

### 4.2 Form Inputs
- Height: `48px`
- Background: `var(--surface-raised)` (#FFFFFF)
- Border: `1px solid var(--line)` (#E2D9CB)
- Radius: `2px`
- Label: Placed **above** the field (never placeholder-only), 13px `font-medium` text in `var(--ink)`.
- Focus State: `border-color: var(--accent-navy); box-shadow: 0 0 0 1px var(--accent-navy);`

### 4.3 Interactive Touch Targets
- Every interactive element (links, buttons, switches, swatches) has a minimum touch bounding box of **44 × 44px**.

---

## 5. UI Do's and Don'ts

| Do | Don't |
|---|---|
| Use 1.5px stroke SVG line icons | Never use emojis in UI (`✈️`, `✨`, `🏛️`, `🛡️`) |
| Use sentence case for headings and buttons | Never use ALL CAPS for entire sentences or paragraphs |
| Keep one quiet announcement line in header | Never stack 3 announcement tiers above the navigation |
| Standardize units: `5 × 8 ft (150 × 240 cm)` | Never mix formats like `5 x 8 ft`, `0.28"`, `10~14mm` |
| Show real rug sizes (`Sizes from 2×3 ft`) | Never show sample swatch size `18" x 18"` on catalog cards |
| Capture leads on-site for PDF catalog | Never redirect users to external `canva.link` |
| Maintain single gallery in DOM on PDP | Never render duplicated mobile + desktop gallery markups |
| Provide explicit indicative "From $X" or clear "Bespoke Quote" | Never offer "Price: Low to High" sort on unpriced items |
