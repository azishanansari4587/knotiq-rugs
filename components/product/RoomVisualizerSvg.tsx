"use client";

import React, { useId } from "react";
import { RoomType, LivingLayout, BedroomBedSize, BedroomPlacement, DiningSeats, SizeRecommendation } from "@/lib/size-guide/types";

interface RoomVisualizerSvgProps {
  roomType: RoomType;
  roomLengthCm: number;
  roomWidthCm: number;
  recommendation: SizeRecommendation | null;
  productImageUrl?: string | null;
  productName: string;
  livingLayout?: LivingLayout;
  bedSize?: BedroomBedSize;
  bedroomPlacement?: BedroomPlacement;
  diningSeats?: DiningSeats;
  className?: string;
}

export default function RoomVisualizerSvg({
  roomType,
  roomLengthCm,
  roomWidthCm,
  recommendation,
  productImageUrl,
  productName,
  livingLayout = "front-legs",
  bedSize = "queen",
  bedroomPlacement = "under-bed",
  diningSeats = 6,
  className = "",
}: RoomVisualizerSvgProps) {
  const uid = useId().replace(/:/g, "_");
  const patternId = `rug_pat_${uid}`;
  const shadowId = `rug_shd_${uid}`;

  // Orientation: length along X axis, width along Y axis
  const roomL = Math.max(roomLengthCm, roomWidthCm);
  const roomW = Math.min(roomLengthCm, roomWidthCm);

  // SVG coordinate padding for dimension lines
  const padX = 55;
  const padY = 55;
  const vbX = -padX;
  const vbY = -padY;
  const vbW = roomL + padX * 2;
  const vbH = roomW + padY * 2;

  // Rug dimensions
  const rugL = recommendation ? Math.max(recommendation.widthCm, recommendation.lengthCm) : 0;
  const rugW = recommendation ? Math.min(recommendation.widthCm, recommendation.lengthCm) : 0;
  const isRound = recommendation?.shape === "Round";

  // Rug positioning: centered by default
  let rugX = (roomL - rugL) / 2;
  let rugY = (roomW - rugW) / 2;

  // Custom positioning based on room layout
  if (roomType === "living" && livingLayout === "front-legs") {
    // Center in room with slight shift toward seating
    rugX = (roomL - rugL) / 2;
    rugY = (roomW - rugW) / 2;
  } else if (roomType === "bedroom" && bedroomPlacement === "under-bed") {
    // Rug placed under bottom 2/3 of bed
    const bedLength = bedSize === "king" ? 203 : bedSize === "single" ? 190 : 203;
    const bedTopY = 30; // 30cm from top wall
    rugY = bedTopY + bedLength * 0.35; // starts 35% down the bed
    rugX = (roomL - rugL) / 2;
  }

  // Bare floor clearances
  const clearanceX = Math.max(0, Math.round((roomL - rugL) / 2));
  const clearanceY = Math.max(0, Math.round((roomW - rugW) / 2));

  // Accessibility strings
  const accessibleTitle = recommendation
    ? `Top-down floor plan of ${roomL}cm by ${roomW}cm ${roomType} with a ${recommendation.size_ft} (${recommendation.size_cm}cm) ${recommendation.shape} rug`
    : `Room layout preview`;

  const accessibleDesc = recommendation
    ? `The recommended ${recommendation.tierLabel} rug leaves approximately ${clearanceX}cm (${(clearanceX / 2.54).toFixed(0)} inches) of exposed hardwood floor around the perimeter.`
    : `Enter room dimensions to view to-scale rug placement.`;

  return (
    <div className={`relative w-full overflow-hidden flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        className="w-full h-auto max-h-[460px] transition-all duration-500 ease-out"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={accessibleTitle}
      >
        <title>{accessibleTitle}</title>
        <desc>{accessibleDesc}</desc>

        <defs>
          {/* Rug Image Pattern Fill */}
          {productImageUrl ? (
            <pattern
              id={patternId}
              width="1"
              height="1"
              patternContentUnits="objectBoundingBox"
            >
              <image
                href={productImageUrl}
                x="0"
                y="0"
                width="1"
                height="1"
                preserveAspectRatio="xMidYMid slice"
              />
            </pattern>
          ) : (
            <pattern
              id={patternId}
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <rect width="20" height="20" fill="#eaddcf" />
              <path d="M 0 0 L 20 20 M 20 0 L 0 20" stroke="#d5beaa" strokeWidth="0.8" />
            </pattern>
          )}

          {/* Soft Luxury Drop Shadow */}
          <filter id={shadowId} x="-10%" y="-10%" width="125%" height="125%">
            <feDropShadow
              dx="0"
              dy="3"
              stdDeviation="5"
              floodColor="#1b1713"
              floodOpacity="0.14"
            />
          </filter>

          {/* Dimension arrow markers */}
          <marker
            id={`arr_start_${uid}`}
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="4"
            markerHeight="4"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#78716c" />
          </marker>
          <marker
            id={`arr_end_${uid}`}
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="4"
            markerHeight="4"
            orient="auto"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#78716c" />
          </marker>
        </defs>

        {/* 1. Room Floor Surface */}
        <rect
          x="0"
          y="0"
          width={roomL}
          height={roomW}
          rx="8"
          fill="#faf8f5"
          stroke="#d6cdc4"
          strokeWidth="2.5"
          className="transition-all duration-300"
        />

        {/* Subtle wood plank lines for realistic scale context */}
        {Array.from({ length: Math.floor(roomW / 40) }).map((_, i) => (
          <line
            key={`plank_${i}`}
            x1="2"
            y1={(i + 1) * 40}
            x2={roomL - 2}
            y2={(i + 1) * 40}
            stroke="#f0ece6"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
        ))}

        {/* 2. Bare Floor Highlight (Margin area around rug) */}
        {recommendation && (
          <rect
            x="4"
            y="4"
            width={roomL - 8}
            height={roomW - 8}
            rx="6"
            fill="#a88a4e"
            fillOpacity="0.04"
            stroke="#a88a4e"
            strokeWidth="1"
            strokeDasharray="3 3"
            strokeOpacity="0.3"
          />
        )}

        {/* 3. The Rug (Strictly to scale with real product image fill) */}
        {recommendation && (
          <g className="transition-all duration-500 ease-in-out">
            {isRound ? (
              <circle
                cx={rugX + rugW / 2}
                cy={rugY + rugW / 2}
                r={rugW / 2}
                fill={`url(#${patternId})`}
                stroke="#8a5a2b"
                strokeWidth="2"
                filter={`url(#${shadowId})`}
                className="transition-all duration-500"
              />
            ) : (
              <rect
                x={rugX}
                y={rugY}
                width={rugL}
                height={rugW}
                rx={recommendation.shape === "Runner" ? 14 : 6}
                fill={`url(#${patternId})`}
                stroke="#8a5a2b"
                strokeWidth="2"
                filter={`url(#${shadowId})`}
                className="transition-all duration-500"
              />
            )}

            {/* Rug subtle woven border highlight */}
            {!isRound && (
              <rect
                x={rugX + 3}
                y={rugY + 3}
                width={Math.max(0, rugL - 6)}
                height={Math.max(0, rugW - 6)}
                rx={recommendation.shape === "Runner" ? 12 : 4}
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.2"
                strokeOpacity="0.4"
              />
            )}
          </g>
        )}

        {/* 4. Furniture Silhouettes */}
        <g id="furniture-layer" className="transition-all duration-500 ease-out">
          {/* A. LIVING ROOM */}
          {roomType === "living" && (
            <LivingFurniture
              roomL={roomL}
              roomW={roomW}
              rugX={rugX}
              rugY={rugY}
              rugL={rugL}
              rugW={rugW}
              layout={livingLayout}
            />
          )}

          {/* B. BEDROOM */}
          {roomType === "bedroom" && (
            <BedroomFurniture
              roomL={roomL}
              roomW={roomW}
              bedSize={bedSize}
              placement={bedroomPlacement}
            />
          )}

          {/* C. DINING ROOM */}
          {roomType === "dining" && (
            <DiningFurniture
              roomL={roomL}
              roomW={roomW}
              seats={diningSeats}
            />
          )}

          {/* D. HALLWAY */}
          {roomType === "hallway" && (
            <HallwayFurniture roomL={roomL} roomW={roomW} />
          )}

          {/* E. OFFICE */}
          {roomType === "office" && (
            <OfficeFurniture roomL={roomL} roomW={roomW} />
          )}

          {/* F. KIDS */}
          {roomType === "kids" && (
            <KidsFurniture roomL={roomL} roomW={roomW} />
          )}
        </g>

        {/* 5. Dimension Callout Lines & Badges */}
        <g id="dimension-lines" className="text-stone-600 font-sans font-medium text-[10px]">
          {/* Room Length Dimension (Top horizontal) */}
          <line
            x1="0"
            y1="-24"
            x2={roomL}
            y2="-24"
            stroke="#78716c"
            strokeWidth="1.2"
            markerStart={`url(#arr_start_${uid})`}
            markerEnd={`url(#arr_end_${uid})`}
          />
          <line x1="0" y1="-32" x2="0" y2="0" stroke="#d6cdc4" strokeWidth="1" strokeDasharray="2 2" />
          <line x1={roomL} y1="-32" x2={roomL} y2="0" stroke="#d6cdc4" strokeWidth="1" strokeDasharray="2 2" />
          {/* Room Length Badge */}
          <g transform={`translate(${roomL / 2}, -24)`}>
            <rect x="-42" y="-10" width="84" height="20" rx="4" fill="#ffffff" stroke="#e2dcd5" strokeWidth="1" />
            <text x="0" y="3.5" textAnchor="middle" fill="#292524" className="text-[9.5px] font-semibold">
              {Math.round(roomL)} cm ({(roomL / 30.48).toFixed(1)}&apos;)
            </text>
          </g>

          {/* Room Width Dimension (Left vertical) */}
          <line
            x1="-24"
            y1="0"
            x2="-24"
            y2={roomW}
            stroke="#78716c"
            strokeWidth="1.2"
            markerStart={`url(#arr_start_${uid})`}
            markerEnd={`url(#arr_end_${uid})`}
          />
          <line x1="-32" y1="0" x2="0" y2="0" stroke="#d6cdc4" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="-32" y1={roomW} x2="0" y2={roomW} stroke="#d6cdc4" strokeWidth="1" strokeDasharray="2 2" />
          {/* Room Width Badge */}
          <g transform={`translate(-24, ${roomW / 2}) rotate(-90)`}>
            <rect x="-42" y="-10" width="84" height="20" rx="4" fill="#ffffff" stroke="#e2dcd5" strokeWidth="1" />
            <text x="0" y="3.5" textAnchor="middle" fill="#292524" className="text-[9.5px] font-semibold">
              {Math.round(roomW)} cm ({(roomW / 30.48).toFixed(1)}&apos;)
            </text>
          </g>

          {/* Bare Floor Margin Indicators (when rug exists) */}
          {recommendation && clearanceX >= 15 && (
            <g className="opacity-90">
              {/* Bare floor right margin line */}
              <line
                x1={rugX + rugL}
                y1={roomW / 2}
                x2={roomL}
                y2={roomW / 2}
                stroke="#a88a4e"
                strokeWidth="1.2"
                strokeDasharray="2 2"
              />
              <rect
                x={rugX + rugL + (clearanceX - 42) / 2}
                y={roomW / 2 - 8}
                width="42"
                height="16"
                rx="3"
                fill="#ffffff"
                stroke="#a88a4e"
                strokeWidth="0.8"
              />
              <text
                x={rugX + rugL + clearanceX / 2}
                y={roomW / 2 + 3}
                textAnchor="middle"
                fill="#8a5a2b"
                className="text-[8px] font-bold"
              >
                {clearanceX} cm
              </text>
            </g>
          )}

          {/* Rug Size Center Badge */}
          {recommendation && (
            <g transform={`translate(${rugX + rugL / 2}, ${rugY + rugW / 2})`}>
              <rect
                x="-52"
                y="-13"
                width="104"
                height="26"
                rx="5"
                fill="#ffffff"
                fillOpacity="0.95"
                stroke="#8a5a2b"
                strokeWidth="1.2"
                className="drop-shadow-xs"
              />
              <text
                x="0"
                y="-1"
                textAnchor="middle"
                fill="#1f1b16"
                className="text-[10px] font-serif font-bold tracking-tight"
              >
                {recommendation.size_ft} ft
              </text>
              <text
                x="0"
                y="9"
                textAnchor="middle"
                fill="#78716c"
                className="text-[8px] font-sans font-medium"
              >
                {recommendation.size_cm} cm
              </text>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

/**
 * Living Room Furniture Silhouette Component
 */
function LivingFurniture({
  roomL,
  roomW,
  rugX,
  rugY,
  rugL,
  rugW,
  layout,
}: {
  roomL: number;
  roomW: number;
  rugX: number;
  rugY: number;
  rugL: number;
  rugW: number;
  layout: LivingLayout;
}) {
  const sofaW = 210;
  const sofaD = 88;
  const sofaX = (roomL - sofaW) / 2;

  // Position sofa based on layout
  let sofaY = 25;
  if (layout === "front-legs") {
    // Front legs overlap rug by ~25cm
    sofaY = Math.max(15, rugY - sofaD + 25);
  } else if (layout === "all-on") {
    // Completely on rug
    sofaY = Math.max(20, rugY + 20);
  } else {
    // Coffee table only: sofa floats before rug
    sofaY = Math.max(15, rugY - sofaD - 15);
  }

  const tableW = 115;
  const tableD = 60;
  const tableX = (roomL - tableW) / 2;
  const tableY = sofaY + sofaD + 35;

  return (
    <g id="living-set">
      {/* 3-Seater Sofa */}
      <g transform={`translate(${sofaX}, ${sofaY})`}>
        {/* Main Base */}
        <rect
          x="0"
          y="0"
          width={sofaW}
          height={sofaD}
          rx="10"
          fill="#ffffff"
          stroke="#57534e"
          strokeWidth="1.5"
        />
        {/* Backrest Cushion */}
        <rect
          x="12"
          y="4"
          width={sofaW - 24}
          height="22"
          rx="6"
          fill="#f5f5f4"
          stroke="#78716c"
          strokeWidth="1"
        />
        {/* Left Armrest */}
        <rect x="3" y="10" width="16" height={sofaD - 16} rx="4" fill="#f5f5f4" stroke="#78716c" strokeWidth="1" />
        {/* Right Armrest */}
        <rect x={sofaW - 19} y="10" width="16" height={sofaD - 16} rx="4" fill="#f5f5f4" stroke="#78716c" strokeWidth="1" />
        {/* 3 Seat Cushions */}
        <line x1={sofaW / 3} y1="28" x2={sofaW / 3} y2={sofaD - 4} stroke="#a8a29e" strokeWidth="1" strokeDasharray="2 2" />
        <line x1={(sofaW * 2) / 3} y1="28" x2={(sofaW * 2) / 3} y2={sofaD - 4} stroke="#a8a29e" strokeWidth="1" strokeDasharray="2 2" />
      </g>

      {/* Coffee Table */}
      <g transform={`translate(${tableX}, ${tableY})`}>
        <rect
          x="0"
          y="0"
          width={tableW}
          height={tableD}
          rx="8"
          fill="#ffffff"
          stroke="#44403c"
          strokeWidth="1.5"
        />
        <rect
          x="6"
          y="6"
          width={tableW - 12}
          height={tableD - 12}
          rx="4"
          fill="#fafaf9"
          stroke="#d6d3d1"
          strokeWidth="0.8"
        />
      </g>

      {/* Left Accent Armchair */}
      <g transform={`translate(${Math.max(10, sofaX - 65)}, ${tableY - 10}) rotate(30)`}>
        <rect x="0" y="0" width="65" height="65" rx="8" fill="#ffffff" stroke="#78716c" strokeWidth="1.2" />
        <rect x="4" y="4" width="57" height="16" rx="4" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="0.8" />
      </g>

      {/* Right Accent Armchair */}
      <g transform={`translate(${Math.min(roomL - 75, sofaX + sofaW + 15)}, ${tableY + 20}) rotate(-30)`}>
        <rect x="0" y="0" width="65" height="65" rx="8" fill="#ffffff" stroke="#78716c" strokeWidth="1.2" />
        <rect x="4" y="4" width="57" height="16" rx="4" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="0.8" />
      </g>
    </g>
  );
}

/**
 * Bedroom Furniture Silhouette Component
 */
function BedroomFurniture({
  roomL,
  roomW,
  bedSize,
  placement,
}: {
  roomL: number;
  roomW: number;
  bedSize: BedroomBedSize;
  placement: BedroomPlacement;
}) {
  const bedW = bedSize === "king" ? 193 : bedSize === "single" ? 99 : 152;
  const bedL = bedSize === "king" ? 203 : bedSize === "single" ? 190 : 203;
  const bedX = (roomL - bedW) / 2;
  const bedY = 25; // 25cm from top wall

  const standW = 48;
  const standD = 38;

  return (
    <g id="bedroom-set">
      {/* Left Nightstand */}
      <rect
        x={bedX - standW - 12}
        y={bedY}
        width={standW}
        height={standD}
        rx="4"
        fill="#ffffff"
        stroke="#78716c"
        strokeWidth="1.2"
      />
      {/* Right Nightstand */}
      <rect
        x={bedX + bedW + 12}
        y={bedY}
        width={standW}
        height={standD}
        rx="4"
        fill="#ffffff"
        stroke="#78716c"
        strokeWidth="1.2"
      />

      {/* Bed Base & Mattress */}
      <g transform={`translate(${bedX}, ${bedY})`}>
        {/* Headboard */}
        <rect
          x="-6"
          y="0"
          width={bedW + 12}
          height="14"
          rx="4"
          fill="#44403c"
          stroke="#292524"
          strokeWidth="1.2"
        />
        {/* Mattress Base */}
        <rect
          x="0"
          y="14"
          width={bedW}
          height={bedL}
          rx="6"
          fill="#ffffff"
          stroke="#57534e"
          strokeWidth="1.5"
        />
        {/* Duvet / Quilt fold line */}
        <rect
          x="4"
          y={bedL * 0.4}
          width={bedW - 8}
          height={bedL * 0.6}
          rx="4"
          fill="#f5f5f4"
          stroke="#d6d3d1"
          strokeWidth="1"
        />
        {/* Pillows */}
        {bedSize === "single" ? (
          <rect x={bedW / 4} y="22" width={bedW / 2} height="32" rx="4" fill="#fafaf9" stroke="#a8a29e" strokeWidth="1" />
        ) : (
          <>
            <rect x="12" y="22" width={bedW / 2 - 20} height="36" rx="4" fill="#fafaf9" stroke="#a8a29e" strokeWidth="1" />
            <rect x={bedW / 2 + 8} y="22" width={bedW / 2 - 20} height="36" rx="4" fill="#fafaf9" stroke="#a8a29e" strokeWidth="1" />
          </>
        )}
      </g>
    </g>
  );
}

/**
 * Dining Furniture Silhouette Component
 */
function DiningFurniture({
  roomL,
  roomW,
  seats,
}: {
  roomL: number;
  roomW: number;
  seats: DiningSeats;
}) {
  const tableW = seats === 8 ? 240 : seats === 4 ? 140 : 190;
  const tableD = seats === 8 ? 98 : seats === 4 ? 85 : 92;
  const tableX = (roomL - tableW) / 2;
  const tableY = (roomW - tableD) / 2;

  const chairsPerSide = seats === 8 ? 3 : seats === 4 ? 1 : 2;
  const chairSpacing = tableW / (chairsPerSide + 1);

  return (
    <g id="dining-set">
      {/* Chairs - Top Row */}
      {Array.from({ length: chairsPerSide }).map((_, i) => (
        <rect
          key={`top_chair_${i}`}
          x={tableX + (i + 1) * chairSpacing - 20}
          y={tableY - 32}
          width="40"
          height="32"
          rx="4"
          fill="#ffffff"
          stroke="#78716c"
          strokeWidth="1.2"
        />
      ))}

      {/* Chairs - Bottom Row */}
      {Array.from({ length: chairsPerSide }).map((_, i) => (
        <rect
          key={`bot_chair_${i}`}
          x={tableX + (i + 1) * chairSpacing - 20}
          y={tableY + tableD}
          width="40"
          height="32"
          rx="4"
          fill="#ffffff"
          stroke="#78716c"
          strokeWidth="1.2"
        />
      ))}

      {/* Head Chairs (Left & Right) */}
      <rect
        x={tableX - 32}
        y={tableY + tableD / 2 - 20}
        width="32"
        height="40"
        rx="4"
        fill="#ffffff"
        stroke="#78716c"
        strokeWidth="1.2"
      />
      <rect
        x={tableX + tableW}
        y={tableY + tableD / 2 - 20}
        width="32"
        height="40"
        rx="4"
        fill="#ffffff"
        stroke="#78716c"
        strokeWidth="1.2"
      />

      {/* Dining Table Surface */}
      <g transform={`translate(${tableX}, ${tableY})`}>
        <rect
          x="0"
          y="0"
          width={tableW}
          height={tableD}
          rx="8"
          fill="#ffffff"
          stroke="#44403c"
          strokeWidth="1.8"
        />
        <rect
          x="8"
          y="8"
          width={tableW - 16}
          height={tableD - 16}
          rx="4"
          fill="#fafaf9"
          stroke="#e7e5e4"
          strokeWidth="1"
        />
      </g>
    </g>
  );
}

/**
 * Hallway Corridor Silhouette Component
 */
function HallwayFurniture({ roomL, roomW }: { roomL: number; roomW: number }) {
  return (
    <g id="hallway-set">
      {/* Front door threshold indicator */}
      <line x1="12" y1="0" x2="12" y2={roomW} stroke="#78716c" strokeWidth="2.5" />
      <text x="18" y={roomW / 2 + 3} fill="#78716c" className="text-[8px] font-sans font-semibold uppercase tracking-wider">
        Entry
      </text>
      {/* Entry console table */}
      <rect
        x={roomL * 0.35}
        y="4"
        width="90"
        height="28"
        rx="3"
        fill="#ffffff"
        stroke="#78716c"
        strokeWidth="1.2"
      />
    </g>
  );
}

/**
 * Home Office Furniture Silhouette Component
 */
function OfficeFurniture({ roomL, roomW }: { roomL: number; roomW: number }) {
  const deskW = 150;
  const deskD = 75;
  const deskX = (roomL - deskW) / 2;
  const deskY = 30;

  return (
    <g id="office-set">
      {/* Desk */}
      <rect
        x={deskX}
        y={deskY}
        width={deskW}
        height={deskD}
        rx="6"
        fill="#ffffff"
        stroke="#44403c"
        strokeWidth="1.5"
      />
      {/* Laptop / Monitor on desk */}
      <rect
        x={deskX + deskW / 2 - 25}
        y={deskY + 12}
        width="50"
        height="28"
        rx="3"
        fill="#e7e5e4"
        stroke="#78716c"
        strokeWidth="1"
      />
      {/* Rolling Executive Chair */}
      <circle
        cx={deskX + deskW / 2}
        cy={deskY + deskD + 35}
        r="24"
        fill="#ffffff"
        stroke="#57534e"
        strokeWidth="1.5"
      />
      <circle
        cx={deskX + deskW / 2}
        cy={deskY + deskD + 35}
        r="14"
        fill="#f5f5f4"
        stroke="#a8a29e"
        strokeWidth="1"
      />
    </g>
  );
}

/**
 * Kids Room Furniture Silhouette Component
 */
function KidsFurniture({ roomL, roomW }: { roomL: number; roomW: number }) {
  return (
    <g id="kids-set">
      {/* Play Table & Stools */}
      <circle
        cx={roomL * 0.28}
        cy={roomW * 0.35}
        r="32"
        fill="#ffffff"
        stroke="#78716c"
        strokeWidth="1.5"
      />
      <circle cx={roomL * 0.28 - 42} cy={roomW * 0.35} r="12" fill="#ffffff" stroke="#a8a29e" strokeWidth="1" />
      <circle cx={roomL * 0.28 + 42} cy={roomW * 0.35} r="12" fill="#ffffff" stroke="#a8a29e" strokeWidth="1" />

      {/* Toy Storage Bench */}
      <rect
        x={roomL * 0.6}
        y="15"
        width="110"
        height="35"
        rx="4"
        fill="#ffffff"
        stroke="#78716c"
        strokeWidth="1.2"
      />
    </g>
  );
}
