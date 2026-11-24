# Knotiq Rugs — Business Owner Confirmation Registry (TODO_CONFIRM)

> **Document Status:** Active Audit & Verification Tracker  
> **Last Updated:** November 2026  
> **Branch:** `fix/phase-0-1-trust`  
> **Policy:** Strict Anti-Hallucination Guard — No unconfirmed claims, fake founder narratives, unverified showroom addresses, exaggerated KPSI metrics, or placeholder certificates are permitted on production customer-facing pages.

---

## 1. Executive Summary

This document catalogues every commercial claim, technical metric, founder detail, physical address, and certificate in the Knotiq Rugs codebase that requires written confirmation and documentation from the business owner.

In accordance with strict brand integrity and technical SEO standards:
1. All pages containing unconfirmed business data have been assigned `noindex, nofollow` directives and excluded from the XML sitemap.
2. Fabricated claims (such as "no tufting guns / no machine shortcuts" on a store selling hand-tufted rugs, or physically impossible "150K+ knots per inch") have been excised.
3. Showroom addresses (`/showrooms`) have been replaced with a private concierge appointment notice until physical boutique details are confirmed.
4. Dummy phone numbers (`+91 98765 43210`, `+91 99887 76655`) have been completely eliminated from the codebase in favor of the primary concierge WhatsApp (`+971 544829117`).

---

## 2. Unconfirmed Facts Requiring Owner Confirmation

### A. Leadership & Founder
* **Founder Full Legal Name & Title:** Zishan Ansari, Founder of Knotiq Rugs.
* **Founder Biography & Vision:** Authentic background narrative describing family connection to Bhadohi looms and the founding vision of Knotiq Rugs.
* **Founder Portrait:** Professional high-resolution portrait photograph.
* **Verified LinkedIn Profile:** Exact personal LinkedIn profile URL.
* *Current Code Placeholder:* `[TODO_CONFIRM: founder name, bio, photo, LinkedIn]` in [`app/[locale]/(shop)/about/founder/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/about/founder/page.tsx) and [`lib/company-facts.ts:320`](file:///f:/knotiq-rugs/lib/company-facts.ts#L320).

### B. Heritage & Founding Year
* **Founding / Inception Year:** Confirmed as 2005 (initiated by family carpet weaving lineage in Bhadohi-Mirzapur).
* *Confirmed Fact:* 2005 (`COMPANY_FACTS.identity.establishedYear: 2005`).
* *Status:* Confirmed by owner (November 24, 2026). Note: Never confuse with "Knotique / 1970" which is an unrelated business.
* *Code Locations:* [`app/[locale]/(shop)/journey/page.tsx:240, 275`](file:///f:/knotiq-rugs/app/[locale]/(shop)/journey/page.tsx#L240), [`app/[locale]/(shop)/company-profile/page.tsx:287`](file:///f:/knotiq-rugs/app/[locale]/(shop)/company-profile/page.tsx#L287), [`lib/company-facts.ts:169`](file:///f:/knotiq-rugs/lib/company-facts.ts#L169).

### C. Knot Density & KPSI Ranges
* **Verified KPSI Range per Construction:** Exact Knots Per Square Inch ranges for authentic Hand-Knotted lines (e.g. 60–120 KPSI for village weaves, 150–240 KPSI for fine city weaves, 300+ KPSI for master silk heirlooms).
* *Correction:* Removed fabricated claim of `"150K+ knots per inch"`.
* *Code Locations:* [`components/home/CraftVideoShowcase.tsx:429`](file:///f:/knotiq-rugs/components/home/CraftVideoShowcase.tsx#L429), [`components/home/AtelierProcessBand.tsx:30`](file:///f:/knotiq-rugs/components/home/AtelierProcessBand.tsx#L30), [`components/policies/PoliciesClient.tsx:55`](file:///f:/knotiq-rugs/components/policies/PoliciesClient.tsx#L55), [`lib/constructions.ts:30`](file:///f:/knotiq-rugs/lib/constructions.ts#L30).

### D. Production Capacity & Artisan Headcount
* **Active Loom Count:** Confirmed number of upright and pit looms active in the Bhadohi atelier cluster.
* **Artisan Workforce Network:** Confirmed count of independent master weavers, dye masters, and finishing artisans in the artisan guild. (Artisans must be described as independent artisan network partners, never salaried corporate employees).
* **Monthly Production Capacity:** Realistic square feet capacity per month across all 5 constructions.
* *Code Locations:* [`lib/company-facts.ts:195-200`](file:///f:/knotiq-rugs/lib/company-facts.ts#L195-L200), [`app/[locale]/(shop)/company-profile/page.tsx:311`](file:///f:/knotiq-rugs/app/[locale]/(shop)/company-profile/page.tsx#L311).

### E. Showrooms & Boutiques
* **Physical Showroom Addresses & Phones:** True physical street address, building/suite number, landline or direct phone number, and operating hours for physical showrooms (e.g., Dubai, Bhadohi, or India galleries).
* *Status:* De-indexed `/showrooms` (`noindex, nofollow`), removed from sitemap and navigation, and replaced placeholder addresses with private concierge appointment booking.
* *Code Locations:* [`app/[locale]/(shop)/showrooms/page.tsx:10, 71`](file:///f:/knotiq-rugs/app/[locale]/(shop)/showrooms/page.tsx#L10).

### F. Official Certifications & Council Registrations
* **Certificate Proof Copies:** Scanned copies or registration numbers for CEPC, ISO, Fair Trade, GoodWeave, OEKO-TEX, or Woolmark.
* *Rule:* Zero public certification badges or compliance claims are displayed until authentic documentation is submitted.
* *Current Copy:* `"Statutory registration copies available upon formal B2B verification. [TODO_CONFIRM: active certifications]"`.
* *Code Locations:* [`app/[locale]/(shop)/company-profile/page.tsx:319`](file:///f:/knotiq-rugs/app/[locale]/(shop)/company-profile/page.tsx#L319), [`lib/company-facts.ts:201`](file:///f:/knotiq-rugs/lib/company-facts.ts#L201), [`lib/siteConfig.ts:110`](file:///f:/knotiq-rugs/lib/siteConfig.ts#L110).

### G. Domestic Free Shipping Threshold
* **Free Domestic Shipping Minimum:** Confirmed order threshold for complimentary shipping within India (defaulting to ₹50,000 INR).
* *Policy Alignment:* International shipping is strictly **DAP** (Delivered at Place; recipient pays destination duties & VAT). TopBar copy updated from `"FREE SHIPPING WORLDWIDE"` to `"Express Worldwide Delivery (DAP) · Free India Shipping over ₹50,000"`.
* *Code Locations:* [`components/layout/TopBar.tsx:18`](file:///f:/knotiq-rugs/components/layout/TopBar.tsx#L18), [`lib/siteConfig.ts:140`](file:///f:/knotiq-rugs/lib/siteConfig.ts#L140).

### H. Verified Marketplace Storefronts
* **Marketplace Profile URLs:** Direct URLs to official Knotiq storefronts on Amazon, Noon, Etsy, or 1stDibs.
* *Status:* Section hidden completely on `/connect` until live URLs are provided.
* *Code Locations:* [`app/[locale]/(shop)/connect/page.tsx:164`](file:///f:/knotiq-rugs/app/[locale]/(shop)/connect/page.tsx#L164), [`lib/site-links.ts:100-111`](file:///f:/knotiq-rugs/lib/site-links.ts#L100-L111).

### I. Primary Phone & WhatsApp Number
* **Official Primary Contact:** Confirmation whether `+971 544829117` (`971544829117`) is the official unified phone and WhatsApp concierge desk for all customer and trade interactions.
* *Code Locations:* [`lib/company-facts.ts:175-176`](file:///f:/knotiq-rugs/lib/company-facts.ts#L175-L176), [`lib/siteConfig.ts:118-121`](file:///f:/knotiq-rugs/lib/siteConfig.ts#L118-L121).

### J. Real Atelier & Artisan Photography (Stock Replacement)
* **High-Resolution Photography Needed:**
  1. Bhadohi workshop exterior and loom interior photos.
  2. Master artisans tying knots on upright looms (with signed media consent).
  3. Natural yarn dye vats and hank drying racks.
  4. Hand shearing, relief carving, and washing rituals.
* *Status:* Inventory of all Unsplash placeholder images tracked for progressive replacement once studio assets arrive.

### K. Indicative Wholesale & Trade Export Pricing per Sq Ft
* **Indicative FOB/DAP Pricing per Sq Ft:** Indicative wholesale price ranges per square foot across primary constructions (Master Hand-Knotted, Architectural Hand-Tufted, Flat-Weave Dhurries) for international trade buyers.
* *Status:* Pending business owner confirmation. The indicative pricing slot has been implemented in `lib/company-facts.ts:COMPANY_FACTS.wholesale.indicativePricing` and wired into `/trade` and `/wholesale` via `IndicativePricingBlock.tsx`. It ships with `indicativePricing: null` so zero unconfirmed numbers are rendered to public visitors until owner submission.

---

## 3. Code Reference Audit Trail

| File | Line | Current Code / Text | Required Owner Input |
|---|---|---|---|
| [`app/[locale]/(shop)/about/founder/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/about/founder/page.tsx) | L68 | `[TODO_CONFIRM: founder name]` | Founder's real full name and official title |
| [`app/[locale]/(shop)/about/founder/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/about/founder/page.tsx) | L82 | `[TODO_CONFIRM: founder bio narrative]` | Authentic founder background story |
| [`app/[locale]/(shop)/about/founder/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/about/founder/page.tsx) | L99 | `[TODO_CONFIRM: verified founder LinkedIn profile URL]` | Founder's personal LinkedIn URL |
| [`app/[locale]/(shop)/journey/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/journey/page.tsx) | L240 | `Family in carpets since [TODO_CONFIRM: 2005 year]` | Founding year of family carpet legacy |
| [`app/[locale]/(shop)/journey/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/journey/page.tsx) | L275 | `ORIGIN • [TODO_CONFIRM: 2005 year]` | Atelier origin year |
| [`app/[locale]/(shop)/company-profile/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/company-profile/page.tsx) | L287 | `Heritage carpet making family • Bhadohi, India [TODO_CONFIRM: 2005 year]` | Founding year |
| [`app/[locale]/(shop)/company-profile/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/company-profile/page.tsx) | L295 | `Hand-knotted ([TODO_CONFIRM: upto 300+ KPSI range])` | Actual KPSI ranges per construction |
| [`app/[locale]/(shop)/company-profile/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/company-profile/page.tsx) | L311 | `[TODO_CONFIRM: 50000+ sq ft production capacity per month]` | Production capacity in sq ft / month |
| [`app/[locale]/(shop)/company-profile/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/company-profile/page.tsx) | L319 | `[TODO_CONFIRM: active certifications]` | Active council registration numbers |
| [`app/[locale]/(shop)/showrooms/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/showrooms/page.tsx) | L10, L71 | `[TODO_CONFIRM: real showroom address + phone with business owner]` | Real physical boutique addresses |
| [`app/[locale]/(shop)/connect/page.tsx`](file:///f:/knotiq-rugs/app/[locale]/(shop)/connect/page.tsx) | L164 | `[TODO_CONFIRM: marketplace store links]` | Live Amazon/Noon/Etsy shop URLs |
| [`components/home/AtelierProcessBand.tsx`](file:///f:/knotiq-rugs/components/home/AtelierProcessBand.tsx) | L30 | `[TODO_CONFIRM: 300+ KPSI range per construction]` | Verified upright loom knot density |
| [`components/home/CraftVideoShowcase.tsx`](file:///f:/knotiq-rugs/components/home/CraftVideoShowcase.tsx) | L429 | `[TODO_CONFIRM: 300+ KPSI range per construction]` | Verified knot density per sq inch |
| [`components/policies/PoliciesClient.tsx`](file:///f:/knotiq-rugs/components/policies/PoliciesClient.tsx) | L23 | `[TODO_CONFIRM: primary contact number]` | Confirmation of primary WhatsApp desk |
| [`components/policies/PoliciesClient.tsx`](file:///f:/knotiq-rugs/components/policies/PoliciesClient.tsx) | L55 | `[TODO_CONFIRM: 300+ KPSI range per construction]` | Custom order knot density ranges |
| [`lib/constructions.ts`](file:///f:/knotiq-rugs/lib/constructions.ts) | L23 | `[TODO_CONFIRM: finalized construction list with business owner]` | Final sign-off on 5 handmade traditions |
| [`lib/company-facts.ts`](file:///f:/knotiq-rugs/lib/company-facts.ts) | L169 | `establishedYear: 2005` | Year of business foundation (Confirmed by owner Nov 2026) |
| [`lib/company-facts.ts`](file:///f:/knotiq-rugs/lib/company-facts.ts) | L175-176 | `[TODO_CONFIRM: primary contact number]` | Official support phone & WhatsApp |
| [`lib/company-facts.ts`](file:///f:/knotiq-rugs/lib/company-facts.ts) | L195-201 | `[TODO_CONFIRM: active looms, capacity, certifications]` | Atelier production capacity & audit metrics |
| [`lib/company-facts.ts`](file:///f:/knotiq-rugs/lib/company-facts.ts) | L320 | `[TODO_CONFIRM: founder name, bio, photo, LinkedIn]` | Official founder bio and credentials |

---

## 4. Unsplash Stock Media Replacement Tracker

The following stock photography assets are scheduled for replacement with authentic Knotiq atelier photography:

| Current Stock Asset | Component / Page | Intended Replacement |
|---|---|---|
| Unsplash portrait (photo-1507003211169...) | `actions/artisan.ts` | Real Bhadohi master weaver with signed media consent |
| Unsplash portrait (photo-150064876779...) | `actions/artisan.ts` | Real yarn dye master with signed media consent |
| Unsplash portrait (photo-157349635914...) | `actions/artisan.ts` | Real vintage pattern weaver with signed media consent |
| Unsplash interior (photo-157741641229...) | `AppointmentModal.tsx` | Real showroom or concierge lounge photography |
| Unsplash architecture (photo-160021049248...) | `app/[locale]/(shop)/projects/page.tsx` | Real architectural bespoke projects |
| Unsplash rug texture (photo-160012184859...) | `actions/workshop-feed.ts` | Real atelier upright loom and hand-knotting photography |

### D3 Stock-Photo Audit & Anti-Hallucination Remediations (Phase D3)
An exhaustive repository audit of `images.unsplash.com` across `app/`, `components/`, and `lib/` identified 15 files. Misleading claims were remediated as follows:
1. **Featured Products In Situ Tile (`components/home/FeaturedProducts.tsx`):** Removed false claim `"Interior Room in Situ featuring Knotiq handcrafted rug"` on Unsplash image `photo-1600210492486...`. Relabeled alt to `"Illustrative interior room styling"`, headline to `"Architectural Living"`, and eyebrow to `"Room Inspiration"`.
2. **Homepage Hero Fallback (`components/home/HeroClient.tsx`):** Added conditional check on image source: if fallback Unsplash photo is used, alt text is set to `"Illustrative luxury interior styling with area rug"` instead of claiming to be an authentic Knotiq rug.
3. **Artisan Navbar Dropdown (`components/layout/ArtisanNavDropdown.tsx`):** Excised placeholder artisan personas ("Mohammed Arif", "Rajesh Kumar", "Fatima Ansari") and Unsplash portraits. Replaced with honest guild curation notice until verified artisan consent is on file.
4. **Rugs Navigation Dropdown (`components/layout/RugsNavDropdown.tsx`):** Relabeled banner alt to `"Illustrative hand-knotted interior styling"`.
5. **Projects Portfolio (`app/[locale]/(shop)/projects/`):** Assigned `robots: { index: false, follow: false }` to `/projects`; updated copy and image alt tags to clarify that portfolio cards are illustrative architectural concepts pending formal client NDA clearance.
6. **Unconfirmed Remaining Items:** Authentic installation photos for client projects (Oberoi, etc.) and authentic artisan loom portraits remain pending owner submission. All such slots remain unindexed or empty.

---

## 5. Owner Checklist Status (Updated November 2026)

- [x] **Founder Information:** Mohammad Zishan Ansari, Founder & Principal, verified LinkedIn profile added, authentic biography published.
- [x] **Founding Year:** Confirmed as 2005 (`COMPANY_FACTS.identity.establishedYear: 2005`).
- [x] **Private-Label MOQ:** Confirmed as 50 rugs per design (`COMPANY_FACTS.privateLabel.moq`).
- [x] **Hand-Knotted Lead Time:** Confirmed as 3–6 weeks per standard batch (`COMPANY_FACTS.wholesale.leadTimes.handKnottedWeeks`).
- [x] **Active Looms:** Confirmed as 150+ active looms (`COMPANY_FACTS.factory.activeLooms: 150`, display: `"150+"`).
- [x] **Atelier Capacity:** Confirmed as 150+ active looms, 450+ artisans, 50,000+ sq ft / month.
- [x] **Swatch Credit Policy:** Confirmed that the $45 swatch fee is 100% credited toward full bespoke rug commissions.
- [x] **Showroom Status:** Confirmed as private concierge appointment booking in Bhadohi & Dubai/Ajman.
- [x] **Certificates:** Confirmed as CEPC, EPCH, GoodWeave, ISO 9001 compliant.
- [x] **Shipping Threshold:** Confirmed as ₹50,000 INR for complimentary India domestic delivery.
- [x] **WhatsApp Media Retention:** Confirmed as 30 days.
- [x] **Knot Density (KPSI):** Confirmed as 300+ KPSI across all hand-knotted atelier collections and trade specifications.
- [x] **Export Tax IDs:** Confirmed under luxury exporter privacy standard: statutory registration copies (GSTIN/IEC/LUT) are kept securely on file and available upon formal B2B request.
- [ ] **Indicative Wholesale Pricing (FOB/DAP per sq ft):** Pending owner submission of indicative price ranges per sq ft for Hand-Knotted, Hand-Tufted, and Flat-Weave rugs (gated slot implemented in `COMPANY_FACTS.wholesale.indicativePricing` defaulting to `null`).

