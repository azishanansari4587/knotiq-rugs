"use client";

import React, { useId } from "react";
import {
  RoomType,
  LivingLayout,
  BedroomBedSize,
  BedroomPlacement,
  DiningSeats,
  DiningTableShape,
  SizeRecommendation,
  CustomFurnitureSizes,
} from "@/lib/size-guide/types";
import { DEFAULT_FURNITURE_SPECS } from "@/lib/size-guide/recommendation";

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
  diningTableShape?: DiningTableShape;
  customFurniture?: CustomFurnitureSizes;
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
  diningTableShape = "rectangle",
  customFurniture = {},
  className = "",
}: RoomVisualizerSvgProps) {
  const uid = useId().replace(/:/g, "_");
  const patternId = `rug_pat_${uid}`;
  const shadowId = `rug_shd_${uid}`;

  // Orientation: room length along X axis, room width along Y axis
  const roomL = Math.max(roomLengthCm, roomWidthCm);
  const roomW = Math.min(roomLengthCm, roomWidthCm);

  // SVG coordinate padding for dimension lines and labels
  const padX = 65;
  const padY = 65;
  const vbX = -padX;
  const vbY = -padY;
  const vbW = roomL + padX * 2;
  const vbH = roomW + padY * 2;

  // Rug dimensions (accounting for orientation in room)
  let rugL = 0;
  let rugW = 0;
  const isRound = recommendation?.shape === "Round";
  const isRunner = recommendation?.shape === "Runner";

  if (recommendation) {
    if (isRound) {
      rugL = recommendation.widthCm;
      rugW = recommendation.widthCm;
    } else if (recommendation.isRotated) {
      // Rotated: length is across room width
      rugW = Math.max(recommendation.widthCm, recommendation.lengthCm);
      rugL = Math.min(recommendation.widthCm, recommendation.lengthCm);
    } else {
      // Standard: length is along room length
      rugL = Math.max(recommendation.widthCm, recommendation.lengthCm);
      rugW = Math.min(recommendation.widthCm, recommendation.lengthCm);
    }
  }

  // Rug positioning: centered by default
  let rugX = (roomL - rugL) / 2;
  let rugY = (roomW - rugW) / 2;

  // Contextual placement based on room type & layout
  if (roomType === "living") {
    rugX = (roomL - rugL) / 2;
    rugY = (roomW - rugW) / 2;
  } else if (roomType === "bedroom") {
    const bedTopY = 30; // 30cm headboard wall gap

    if (bedroomPlacement === "under-bed") {
      rugX = (roomL - rugL) / 2;
      rugY = bedTopY + 15;
    } else if (bedroomPlacement === "under-two-thirds") {
      rugX = (roomL - rugL) / 2;
      rugY = bedTopY + 60; // starts in front of nightstands
    } else {
      rugX = (roomL - rugL) / 2;
      rugY = (roomW - rugW) / 2;
    }
  } else if (roomType === "dining") {
    rugX = (roomL - rugL) / 2;
    rugY = (roomW - rugW) / 2;
  } else if (roomType === "hallway") {
    rugX = (roomL - rugL) / 2;
    rugY = (roomW - rugW) / 2;
  }

  // Margin clearances
  const clearanceX = Math.max(0, Math.round((roomL - rugL) / 2));
  const clearanceY = Math.max(0, Math.round((roomW - rugW) / 2));

  // Color coding for margins
  const isHallway = roomType === "hallway";
  const getMarginColor = (margin: number) => {
    if (isHallway) {
      if (margin >= 10) return "#16a34a"; // green
      if (margin >= 8) return "#d97706"; // amber
      return "#dc2626"; // red
    }
    if (margin >= 45) return "#16a34a"; // green
    if (margin >= 30) return "#d97706"; // amber
    return "#dc2626"; // red
  };

  const marginColorX = getMarginColor(clearanceX);
  const marginColorY = getMarginColor(clearanceY);

  // Accessible descriptions
  const accessibleTitle = recommendation
    ? `Architectural to-scale floor plan of ${Math.round(roomL)}cm × ${Math.round(roomW)}cm ${roomType} with a ${recommendation.size_ft} (${recommendation.size_cm}cm) ${recommendation.shape} ${productName} rug`
    : `${productName} room layout floor plan`;

  const accessibleDesc = recommendation
    ? `The recommended ${recommendation.tierLabel} rug leaves ${clearanceX}cm exposed floor along the length and ${clearanceY}cm along the width.`
    : `Enter room dimensions to view to-scale rug placement.`;

  return (
    <div className={`relative w-full overflow-hidden flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        className="w-full h-auto max-h-[480px] transition-all duration-500 ease-out"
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
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <rect width="24" height="24" fill="#f2ede4" />
              <path d="M 0 0 L 24 24 M 24 0 L 0 24" stroke="#d5beaa" strokeWidth="0.8" />
            </pattern>
          )}

          {/* Luxury Drop Shadow */}
          <filter id={shadowId} x="-10%" y="-10%" width="125%" height="125%">
            <feDropShadow
              dx="0"
              dy="3"
              stdDeviation="5"
              floodColor="#1b1713"
              floodOpacity="0.16"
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

        {/* 1. Room Floor Surface (Base wood tone with wall thickness) */}
        <rect
          x="-3"
          y="-3"
          width={roomL + 6}
          height={roomW + 6}
          rx="10"
          fill="#ebe7df"
          stroke="#b8b0a5"
          strokeWidth="3"
        />
        <rect
          x="0"
          y="0"
          width={roomL}
          height={roomW}
          rx="8"
          fill="#faf8f5"
          stroke="#d6cdc4"
          strokeWidth="1.5"
        />

        {/* Subtle wood plank lines for realistic scale context */}
        {Array.from({ length: Math.floor(roomW / 45) }).map((_, i) => (
          <line
            key={`plank_${i}`}
            x1="2"
            y1={(i + 1) * 45}
            x2={roomL - 2}
            y2={(i + 1) * 45}
            stroke="#f0ece6"
            strokeWidth="0.8"
            strokeDasharray="4 6"
          />
        ))}

        {/* 2. Bare Floor Margin Highlight Area */}
        {recommendation && (
          <rect
            x="4"
            y="4"
            width={roomL - 8}
            height={roomW - 8}
            rx="6"
            fill="#a88a4e"
            fillOpacity="0.03"
            stroke="#a88a4e"
            strokeWidth="1"
            strokeDasharray="3 3"
            strokeOpacity="0.25"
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
                rx={isRunner ? 12 : 6}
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
                rx={isRunner ? 10 : 4}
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
              customFurniture={customFurniture}
            />
          )}

          {/* B. BEDROOM */}
          {roomType === "bedroom" && (
            <BedroomFurniture
              roomL={roomL}
              roomW={roomW}
              bedSize={bedSize}
              placement={bedroomPlacement}
              customFurniture={customFurniture}
            />
          )}

          {/* C. DINING ROOM */}
          {roomType === "dining" && (
            <DiningFurniture
              roomL={roomL}
              roomW={roomW}
              seats={diningSeats}
              tableShape={diningTableShape}
              customFurniture={customFurniture}
            />
          )}

          {/* D. HALLWAY */}
          {roomType === "hallway" && (
            <HallwayFurniture roomL={roomL} roomW={roomW} />
          )}

          {/* E. OFFICE */}
          {roomType === "office" && (
            <OfficeFurniture
              roomL={roomL}
              roomW={roomW}
              customFurniture={customFurniture}
            />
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
            y1="-26"
            x2={roomL}
            y2="-26"
            stroke="#78716c"
            strokeWidth="1.2"
            markerStart={`url(#arr_start_${uid})`}
            markerEnd={`url(#arr_end_${uid})`}
          />
          <line x1="0" y1="-34" x2="0" y2="0" stroke="#d6cdc4" strokeWidth="1" strokeDasharray="2 2" />
          <line x1={roomL} y1="-34" x2={roomL} y2="0" stroke="#d6cdc4" strokeWidth="1" strokeDasharray="2 2" />
          <g transform={`translate(${roomL / 2}, -26)`}>
            <rect x="-46" y="-10" width="92" height="20" rx="4" fill="#ffffff" stroke="#e2dcd5" strokeWidth="1" />
            <text x="0" y="3.5" textAnchor="middle" fill="#292524" className="text-[9.5px] font-semibold">
              {Math.round(roomL)} cm ({(roomL / 30.48).toFixed(1)}&apos;)
            </text>
          </g>

          {/* Room Width Dimension (Left vertical) */}
          <line
            x1="-26"
            y1="0"
            x2="-26"
            y2={roomW}
            stroke="#78716c"
            strokeWidth="1.2"
            markerStart={`url(#arr_start_${uid})`}
            markerEnd={`url(#arr_end_${uid})`}
          />
          <line x1="-34" y1="0" x2="0" y2="0" stroke="#d6cdc4" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="-34" y1={roomW} x2="0" y2={roomW} stroke="#d6cdc4" strokeWidth="1" strokeDasharray="2 2" />
          <g transform={`translate(-26, ${roomW / 2}) rotate(-90)`}>
            <rect x="-46" y="-10" width="92" height="20" rx="4" fill="#ffffff" stroke="#e2dcd5" strokeWidth="1" />
            <text x="0" y="3.5" textAnchor="middle" fill="#292524" className="text-[9.5px] font-semibold">
              {Math.round(roomW)} cm ({(roomW / 30.48).toFixed(1)}&apos;)
            </text>
          </g>

          {/* Bare Floor Margin Indicators (with colored band badges) */}
          {recommendation && clearanceX >= 10 && (
            <g className="opacity-95">
              <line
                x1={rugX + rugL}
                y1={roomW / 2}
                x2={roomL}
                y2={roomW / 2}
                stroke={marginColorX}
                strokeWidth="1.4"
                strokeDasharray="2 2"
              />
              <rect
                x={rugX + rugL + (clearanceX - 44) / 2}
                y={roomW / 2 - 8}
                width="44"
                height="16"
                rx="3"
                fill="#ffffff"
                stroke={marginColorX}
                strokeWidth="1"
              />
              <text
                x={rugX + rugL + clearanceX / 2}
                y={roomW / 2 + 3.5}
                textAnchor="middle"
                fill={marginColorX}
                className="text-[8.5px] font-bold"
              >
                {clearanceX} cm
              </text>
            </g>
          )}

          {/* Bare Floor Vertical Margin Indicator */}
          {recommendation && clearanceY >= 10 && (
            <g className="opacity-95">
              <line
                x1={roomL / 2}
                y1={rugY + rugW}
                x2={roomL / 2}
                y2={roomW}
                stroke={marginColorY}
                strokeWidth="1.4"
                strokeDasharray="2 2"
              />
              <rect
                x={roomL / 2 - 22}
                y={rugY + rugW + (clearanceY - 16) / 2}
                width="44"
                height="16"
                rx="3"
                fill="#ffffff"
                stroke={marginColorY}
                strokeWidth="1"
              />
              <text
                x={roomL / 2}
                y={rugY + rugW + (clearanceY - 16) / 2 + 11.5}
                textAnchor="middle"
                fill={marginColorY}
                className="text-[8.5px] font-bold"
              >
                {clearanceY} cm
              </text>
            </g>
          )}

          {/* Rug Size Center Badge & Grade Pill */}
          {recommendation && (
            <g transform={`translate(${rugX + rugL / 2}, ${rugY + rugW / 2})`}>
              <rect
                x="-58"
                y="-18"
                width="116"
                height="36"
                rx="6"
                fill="#ffffff"
                fillOpacity="0.96"
                stroke="#8a5a2b"
                strokeWidth="1.4"
                className="drop-shadow-xs"
              />
              <text
                x="0"
                y="-4"
                textAnchor="middle"
                fill="#1f1b16"
                className="text-[10.5px] font-serif font-bold tracking-tight"
              >
                {recommendation.size_ft} ft
              </text>
              <text
                x="0"
                y="8"
                textAnchor="middle"
                fill="#78716c"
                className="text-[8px] font-sans font-medium"
              >
                {recommendation.size_cm} cm • {recommendation.grade}
              </text>

              {/* Rotation indicator pill if rotated */}
              {recommendation.isRotated && (
                <g transform="translate(0, 24)">
                  <rect
                    x="-38"
                    y="-6"
                    width="76"
                    height="13"
                    rx="6"
                    fill="#1e293b"
                    stroke="#ffffff"
                    strokeWidth="0.8"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill="#ffffff"
                    className="text-[7px] font-sans font-semibold tracking-wide uppercase"
                  >
                    Rotated 90°
                  </text>
                </g>
              )}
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
  rugY,
  layout,
  customFurniture,
}: {
  roomL: number;
  roomW?: number;
  rugX?: number;
  rugY: number;
  rugL?: number;
  rugW?: number;
  layout: LivingLayout;
  customFurniture: CustomFurnitureSizes;
}) {
  const sofaW = customFurniture.sofaWidth ?? DEFAULT_FURNITURE_SPECS.living.sofaWidth; // 220
  const sofaD = customFurniture.sofaDepth ?? DEFAULT_FURNITURE_SPECS.living.sofaDepth; // 95
  const tableW = customFurniture.coffeeTableWidth ?? DEFAULT_FURNITURE_SPECS.living.coffeeTableWidth; // 120
  const tableD = customFurniture.coffeeTableDepth ?? DEFAULT_FURNITURE_SPECS.living.coffeeTableDepth; // 60
  const gap = customFurniture.sofaToTableGap ?? DEFAULT_FURNITURE_SPECS.living.sofaToTableGap; // 45
  const hasSideChairs = customFurniture.includeSideChairs ?? false;

  const sofaX = (roomL - sofaW) / 2;

  let sofaY = 25;
  if (layout === "front-legs") {
    // Front legs overlap rug by ~25-30cm
    sofaY = Math.max(15, rugY - sofaD + 28);
  } else if (layout === "all-on") {
    // Fully on rug with 30cm margin behind
    sofaY = Math.max(20, rugY + 30);
  } else {
    // Floating coffee table: sofa sits outside rug
    sofaY = Math.max(15, rugY - sofaD - 20);
  }

  const tableX = (roomL - tableW) / 2;
  const tableY = sofaY + sofaD + gap;

  return (
    <g id="living-set">
      {/* 3-Seater Sofa */}
      <g transform={`translate(${sofaX}, ${sofaY})`}>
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
        {/* Armrests */}
        <rect x="3" y="10" width="16" height={sofaD - 16} rx="4" fill="#f5f5f4" stroke="#78716c" strokeWidth="1" />
        <rect x={sofaW - 19} y="10" width="16" height={sofaD - 16} rx="4" fill="#f5f5f4" stroke="#78716c" strokeWidth="1" />
        {/* Seat Cushions */}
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

      {/* Side Chairs (Optional) */}
      {hasSideChairs && (
        <>
          <g transform={`translate(${Math.max(10, sofaX - 75)}, ${tableY - 10}) rotate(30)`}>
            <rect x="0" y="0" width="70" height="70" rx="8" fill="#ffffff" stroke="#78716c" strokeWidth="1.2" />
            <rect x="5" y="5" width="60" height="18" rx="4" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="0.8" />
          </g>
          <g transform={`translate(${Math.min(roomL - 85, sofaX + sofaW + 15)}, ${tableY + 25}) rotate(-30)`}>
            <rect x="0" y="0" width="70" height="70" rx="8" fill="#ffffff" stroke="#78716c" strokeWidth="1.2" />
            <rect x="5" y="5" width="60" height="18" rx="4" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="0.8" />
          </g>
        </>
      )}
    </g>
  );
}

/**
 * Bedroom Furniture Silhouette Component
 */
function BedroomFurniture({
  roomL,
  bedSize,
  customFurniture,
}: {
  roomL: number;
  roomW?: number;
  bedSize: BedroomBedSize;
  placement?: BedroomPlacement;
  customFurniture: CustomFurnitureSizes;
}) {
  const bedSpec = DEFAULT_FURNITURE_SPECS.bedroom[bedSize] || DEFAULT_FURNITURE_SPECS.bedroom.queen;
  const bedW = customFurniture.bedWidth ?? bedSpec.width;
  const bedL = customFurniture.bedLength ?? bedSpec.length;
  const standW = customFurniture.nightstandWidth ?? DEFAULT_FURNITURE_SPECS.bedroom.nightstandWidth; // 50
  const standD = 40;

  const bedX = (roomL - bedW) / 2;
  const bedY = 25; // 25cm from top wall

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
        {/* Duvet fold line */}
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
  tableShape,
  customFurniture,
}: {
  roomL: number;
  roomW: number;
  seats: DiningSeats;
  tableShape?: DiningTableShape;
  customFurniture: CustomFurnitureSizes;
}) {
  const isRound = (customFurniture.tableShape ?? tableShape) === "round";

  if (isRound) {
    const tableDia =
      customFurniture.tableDiameter ??
      (seats === 4
        ? DEFAULT_FURNITURE_SPECS.dining.table4.diameter
        : seats === 8
        ? DEFAULT_FURNITURE_SPECS.dining.table8.diameter
        : DEFAULT_FURNITURE_SPECS.dining.table6.diameter);

    const centerX = roomL / 2;
    const centerY = roomW / 2;

    return (
      <g id="dining-set-round">
        {/* Dining Chairs around round table */}
        {Array.from({ length: seats }).map((_, i) => {
          const angle = (i * 2 * Math.PI) / seats;
          const chairR = tableDia / 2 + 25;
          const chairX = centerX + chairR * Math.cos(angle) - 18;
          const chairY = centerY + chairR * Math.sin(angle) - 18;
          return (
            <rect
              key={`chair_${i}`}
              x={chairX}
              y={chairY}
              width="36"
              height="36"
              rx="6"
              fill="#ffffff"
              stroke="#78716c"
              strokeWidth="1.2"
            />
          );
        })}

        {/* Round Table Surface */}
        <circle
          cx={centerX}
          cy={centerY}
          r={tableDia / 2}
          fill="#ffffff"
          stroke="#44403c"
          strokeWidth="1.8"
        />
        <circle
          cx={centerX}
          cy={centerY}
          r={tableDia / 2 - 8}
          fill="#fafaf9"
          stroke="#e7e5e4"
          strokeWidth="1"
        />
      </g>
    );
  }

  // Rectangular Dining Table
  const diningPreset =
    seats === 4
      ? DEFAULT_FURNITURE_SPECS.dining.table4
      : seats === 8
      ? DEFAULT_FURNITURE_SPECS.dining.table8
      : seats === 10
      ? DEFAULT_FURNITURE_SPECS.dining.table10
      : DEFAULT_FURNITURE_SPECS.dining.table6;

  const tableW = customFurniture.tableLength ?? diningPreset.length;
  const tableD = customFurniture.tableWidth ?? diningPreset.width;
  const tableX = (roomL - tableW) / 2;
  const tableY = (roomW - tableD) / 2;

  const chairsPerSide = seats === 10 ? 4 : seats === 8 ? 3 : seats === 4 ? 1 : 2;
  const chairSpacing = tableW / (chairsPerSide + 1);

  return (
    <g id="dining-set-rect">
      {/* Top Chairs */}
      {Array.from({ length: chairsPerSide }).map((_, i) => (
        <rect
          key={`top_chair_${i}`}
          x={tableX + (i + 1) * chairSpacing - 18}
          y={tableY - 30}
          width="36"
          height="30"
          rx="4"
          fill="#ffffff"
          stroke="#78716c"
          strokeWidth="1.2"
        />
      ))}

      {/* Bottom Chairs */}
      {Array.from({ length: chairsPerSide }).map((_, i) => (
        <rect
          key={`bot_chair_${i}`}
          x={tableX + (i + 1) * chairSpacing - 18}
          y={tableY + tableD}
          width="36"
          height="30"
          rx="4"
          fill="#ffffff"
          stroke="#78716c"
          strokeWidth="1.2"
        />
      ))}

      {/* End Chairs */}
      <rect
        x={tableX - 30}
        y={tableY + tableD / 2 - 18}
        width="30"
        height="36"
        rx="4"
        fill="#ffffff"
        stroke="#78716c"
        strokeWidth="1.2"
      />
      <rect
        x={tableX + tableW}
        y={tableY + tableD / 2 - 18}
        width="30"
        height="36"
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
function HallwayFurniture({ roomW }: { roomL?: number; roomW: number }) {
  return (
    <g id="hallway-set">
      {/* Front door threshold indicator */}
      <line x1="14" y1="0" x2="14" y2={roomW} stroke="#78716c" strokeWidth="2.5" />
      <text
        x="20"
        y={roomW / 2 + 3}
        fill="#78716c"
        className="text-[8px] font-sans font-semibold uppercase tracking-wider"
      >
        Entry
      </text>
      {/* Door swing arc */}
      <path
        d={`M 14 0 A ${roomW * 0.75} ${roomW * 0.75} 0 0 1 ${14 + roomW * 0.75} ${roomW * 0.75}`}
        fill="none"
        stroke="#a8a29e"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
    </g>
  );
}

/**
 * Home Office Furniture Silhouette Component
 */
function OfficeFurniture({
  roomL,
  customFurniture,
}: {
  roomL: number;
  roomW?: number;
  customFurniture: CustomFurnitureSizes;
}) {
  const deskW = customFurniture.deskWidth ?? DEFAULT_FURNITURE_SPECS.office.deskWidth; // 140
  const deskD = customFurniture.deskDepth ?? DEFAULT_FURNITURE_SPECS.office.deskDepth; // 70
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
      {/* Laptop / Monitor */}
      <rect
        x={deskX + deskW / 2 - 25}
        y={deskY + 12}
        width="50"
        height="26"
        rx="3"
        fill="#e7e5e4"
        stroke="#78716c"
        strokeWidth="1"
      />
      {/* Executive Rolling Chair */}
      <circle
        cx={deskX + deskW / 2}
        cy={deskY + deskD + 38}
        r="24"
        fill="#ffffff"
        stroke="#57534e"
        strokeWidth="1.5"
      />
      <circle
        cx={deskX + deskW / 2}
        cy={deskY + deskD + 38}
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
        cx={roomL * 0.3}
        cy={roomW * 0.4}
        r="32"
        fill="#ffffff"
        stroke="#78716c"
        strokeWidth="1.5"
      />
      <circle cx={roomL * 0.3 - 44} cy={roomW * 0.4} r="12" fill="#ffffff" stroke="#a8a29e" strokeWidth="1" />
      <circle cx={roomL * 0.3 + 44} cy={roomW * 0.4} r="12" fill="#ffffff" stroke="#a8a29e" strokeWidth="1" />

      {/* Toy Storage Perimeter Shelf */}
      <rect
        x={roomL * 0.62}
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
