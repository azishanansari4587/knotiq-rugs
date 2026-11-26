# Knotiq Rugs — Architectural Room Sizing Guide & Placement Engine

The Room Sizing Guide (`RoomSizeGuide.tsx` and `RoomVisualizerSvg.tsx`) empowers clients and interior designers to determine the exact rug size for their space and furniture layout with zero guesswork, architectural precision, and to-scale SVG renderings.

---

## 1. File Architecture & Where Defaults Live

All room sizing logic, types, visualizer silhouettes, and unit tests are organized cleanly across four decoupled files:

| File | Purpose |
| :--- | :--- |
| `lib/size-guide/types.ts` | Data models, room types, layout enums, grade labels, margin bands, and rule checklist items. |
| `lib/size-guide/recommendation.ts` | **Pure recommendation engine**: math, floating-point cm conversions, orientation evaluations, margin bands, and furniture calculations. |
| `lib/size-guide/analytics.ts` | GTM `dataLayer` and `gtag` client-side event tracking. |
| `components/product/RoomVisualizerSvg.tsx` | Strictly to-scale SVG rendering component with realistic room boundaries, drop shadows, product image fills, and furniture silhouettes. |
| `components/product/RoomSizeGuide.tsx` | Progressive 3-step interactive UI, option chips (`Cozy`, `Best Fit`, `Statement`), checklist breakdown, and PDP integration. |
| `tests/room-size-guide.test.ts` | Node.js native test runner suite covering all 11 core architectural and mathematical cases. |

### Where Furniture & Room Defaults Live

All default measurements reside inside `lib/size-guide/recommendation.ts`:

- **Room Defaults:** `ROOM_DEFAULTS`
  - Living Room: `18 × 14 ft` (min 8 ft, max 40 ft)
  - Bedroom: `16 × 14 ft` (min 8 ft, max 35 ft)
  - Dining Room: `16 × 13 ft` (min 8 ft, max 35 ft)
  - Hallway / Entry: `15 × 3 ft` (min 2.5 ft, max 45 ft)
  - Home Office: `13 × 11 ft` (min 7 ft, max 30 ft)
  - Kids / Nursery: `13 × 11 ft` (min 7 ft, max 30 ft)

- **Furniture Specs:** `DEFAULT_FURNITURE_SPECS`
  - Living: Sofa `220 × 95 cm`, Coffee Table `120 × 60 cm`, Sofa-to-Table Gap `45 cm`.
  - Bedroom: Single `100 × 200 cm`, Double `135 × 190 cm`, Queen `160 × 200 cm`, King `180 × 200 cm`, US King `193 × 203 cm`, Super King `200 × 200 cm`, Nightstands `50 cm` each.
  - Dining: Table 4-seat `80 × 120 cm` (Round `100 cm dia`), 6-seat `90 × 180 cm` (`120 cm dia`), 8-seat `100 × 220 cm` (`150 cm dia`), 10-seat `110 × 260 cm`. Pull-out allowance `60 cm` MIN, `75 cm` IDEAL.
  - Office: Desk `140 × 70 cm`, Chair Roll-out `90 cm` behind desk, Desk Side Margins `30 cm` each side.
  - Hallway: Side clearance `8 cm` MIN, `10–20 cm` IDEAL; End clearance `15 cm` MIN, `15–30 cm` IDEAL.
  - Kids: Coverage ratio `35%–60%`, Wall toy storage margin `≥ 30 cm`.

---

## 2. How to Add a Room Type

To add a new room type (e.g. `"patio"` or `"library"`):

1. **Update Types (`lib/size-guide/types.ts`):**
   ```typescript
   export type RoomType =
     | "living"
     | "bedroom"
     | "dining"
     | "hallway"
     | "office"
     | "kids"
     | "library"; // Added
   ```

2. **Add Room & Furniture Defaults (`lib/size-guide/recommendation.ts`):**
   ```typescript
   export const ROOM_DEFAULTS = {
     // ...
     library: {
       lengthFt: 16,
       widthFt: 12,
       minFt: 8,
       maxFt: 35,
       label: "Reading Room & Library",
       description: "Comfortable perimeter around reading chairs and bookshelves",
     },
   };
   ```

3. **Add Layout Rules inside `evaluateCandidate` (`lib/size-guide/recommendation.ts`):**
   ```typescript
   case "library": {
     // Compute MIN and IDEAL dimensions
     meetsMin = rugW >= 180 && rugL >= 240;
     meetsIdeal = rugW >= 240 && rugL >= 300;
     whyThisSize = `Frames your reading chairs with ${Math.round(minMargin)} cm of perimeter floor.`;
     break;
   }
   ```

4. **Add Furniture Silhouette (`components/product/RoomVisualizerSvg.tsx`):**
   Add a React silhouette component for the new room type (e.g. `<LibraryFurniture />`) inside the SVG layer.

5. **Add Room Pill in `RoomSizeGuide.tsx`:**
   Add the new option to the `roomTypes` array.

---

## 3. How to Change Layout Rules

All sizing rules are pure mathematical functions inside `evaluateCandidate()` in `lib/size-guide/recommendation.ts`:

- **Wall Margins:**
  - `≥ 55 cm`: "Excellent" (Green)
  - `45–55 cm`: "Good" (Green)
  - `30–45 cm`: "Tight" (Amber with advisory warning)
  - `< 30 cm`: "Fail" (Red)
- **Living Room:**
  - `coffee-table`: MIN = table dimensions + 60 cm each side (`W + 120` × `L + 120`).
  - `front-legs`: MIN = 20 cm under sofa, front reaches coffee table, extends ≥ 20 cm past sofa sides.
  - `all-on`: MIN = holds sofa + table + 30 cm behind sofa + 30 cm in front of table. If side chairs enabled, adds 100 cm on each side (+200 cm width).
- **Dining Room:**
  - Pull-out allowance `P`: MIN `60 cm`, IDEAL `75 cm` per chair side. Rug MIN = `table + 2*P`.
- **Bedroom:**
  - `under-two-thirds`: Rug starts 60 cm down from headboard, extends ≥ 60 cm past sides and ≥ 90 cm past foot.
  - `under-bed`: Extends past nightstands by ≥ 60 cm on sides and ≥ 90 cm at foot.
  - `beside-bed`: 2 bedside runners (~bed length, 60–80 cm width).

---

## 4. Key Assumptions Made

1. **Orientation Evaluation:** Every rectangular candidate is evaluated in both orientations (`W × L` and `L × W`). If one orientation violates wall margins or furniture layout while the other fits, the engine selects the working orientation and displays a "Rotated 90°" indicator badge.
2. **Standard Sofa Placement:** Sofas in living rooms are assumed to align along the length axis of the rug unless rotated for long room layouts.
3. **Dining Chair Pull-out:** Pull-out clearance of 60 cm MIN ensures the back chair legs stay on the weave when someone pushes back to stand up. A pile thickness note (≤ 8 mm) is shown to prevent chair leg catching.
4. **Hallway Corridor Clearance:** Because corridors are narrower than living rooms, hallway clearances use specialized thresholds (MIN 8 cm side, IDEAL 10–20 cm; MIN 15 cm end, IDEAL 15–30 cm). If a standard runner leaves < 10 cm, an exact custom runner is automatically calculated and suggested.
5. **No Fit & Custom Sizing:** When no standard size meets MIN furniture requirements, the engine **never** labels anything as "Best Fit". It flags `noFit = true`, explains what would be cut off, and calculates a bespoke size rounded to the nearest 10 cm (capped at loom maximum 600 × 900 cm).
