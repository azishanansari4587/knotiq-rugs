"use client";

import React from "react";
import Image from "next/image";

export default function BrandLoader() {
  return (
    <div className="fixed inset-0 z-[9999] w-screen h-screen flex flex-col items-center justify-center bg-[#fafaf9] dark:bg-[#0E1230] text-stone-900 dark:text-stone-100 overflow-hidden select-none">
      <div className="knotiq-loader-root">
        <style>{`
          .knotiq-loader-root {
            --kr-track: #e0e0e0;
            --kr-track-border: #e2e2e2;
            --kr-shadow-inset-1: #d3d2d2ab;
            --kr-shadow-inset-2: #e9e9e9ab;
            --kr-ball: #e8e8e8;
            font-size: 14px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
          }

          :root.dark .knotiq-loader-root,
          .dark .knotiq-loader-root {
            --kr-track: #1b2148;
            --kr-track-border: #252d62;
            --kr-shadow-inset-1: rgba(14, 18, 48, 0.8);
            --kr-shadow-inset-2: rgba(35, 43, 90, 0.4);
            --kr-ball: #2a835f;
          }

          .kl-main {
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
          }

          .kl-up {
            position: relative;
            width: 14em;
            height: 14em;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .kl-loaders,
          .kl-loadersB {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .kl-loader {
            position: absolute;
            width: 1.15em;
            height: 13em;
            border-radius: 50px;
            background: var(--kr-track);
          }

          .kl-loader:after {
            content: "";
            position: absolute;
            left: 0;
            top: 0;
            width: 1.15em;
            height: 5em;
            background: var(--kr-track);
            border-radius: 50px;
            border: 1px solid var(--kr-track-border);
            box-shadow:
              inset 5px 5px 15px var(--kr-shadow-inset-1),
              inset -5px -5px 15px var(--kr-shadow-inset-2);
            mask-image: linear-gradient(
              to bottom,
              black calc(100% - 48px),
              transparent 100%
            );
          }

          .kl-loader::before {
            content: "";
            position: absolute;
            bottom: 0;
            right: 0;
            width: 1.15em;
            height: 4.5em;
            background: var(--kr-track);
            border-radius: 50px;
            border: 1px solid var(--kr-track-border);
            box-shadow:
              inset 5px 5px 15px var(--kr-shadow-inset-1),
              inset -5px -5px 15px var(--kr-shadow-inset-2);
            mask-image: linear-gradient(
              to top,
              black calc(100% - 48px),
              transparent 100%
            );
          }

          .kl-loaderA {
            position: absolute;
            width: 1.15em;
            height: 13em;
            border-radius: 50px;
            background: transparent;
          }

          .kl-ball {
            width: 1.15em;
            height: 1.15em;
            border-radius: 50%;
            background-color: var(--kr-ball);
            box-shadow:
              rgba(0, 0, 0, 0.17) 0px -10px 10px 0px inset,
              rgba(0, 0, 0, 0.15) 0px -15px 15px 0px inset,
              rgba(0, 0, 0, 0.1) 0px -40px 20px 0px inset,
              rgba(0, 0, 0, 0.06) 0px 2px 1px,
              rgba(0, 0, 0, 0.09) 0px 4px 2px,
              rgba(0, 0, 0, 0.09) 0px 8px 4px,
              rgba(0, 0, 0, 0.09) 0px 16px 8px,
              rgba(0, 0, 0, 0.09) 0px 32px 16px,
              0px -1px 15px -8px rgba(0, 0, 0, 0.09);
            transition: transform 800ms cubic-bezier(1, -0.4, 0, 1.4);
            animation: 3.63s kl-move ease-in-out infinite;
          }

          /* Angular Rotations */
          .kl-loader:nth-child(2), .kl-loaderA:nth-child(2) { transform: rotate(20deg); }
          .kl-loader:nth-child(3), .kl-loaderA:nth-child(3) { transform: rotate(40deg); }
          .kl-loader:nth-child(4), .kl-loaderA:nth-child(4) { transform: rotate(60deg); }
          .kl-loader:nth-child(5), .kl-loaderA:nth-child(5) { transform: rotate(80deg); }
          .kl-loader:nth-child(6), .kl-loaderA:nth-child(6) { transform: rotate(100deg); }
          .kl-loader:nth-child(7), .kl-loaderA:nth-child(7) { transform: rotate(120deg); }
          .kl-loader:nth-child(8), .kl-loaderA:nth-child(8) { transform: rotate(140deg); }
          .kl-loader:nth-child(9), .kl-loaderA:nth-child(9) { transform: rotate(160deg); }
          .kl-loader:nth-child(10), .kl-loaderA:nth-child(10) { transform: rotate(180deg); }

          /* Staggered Ball Animation Delays */
          .kl-ball0 { animation-delay: 0s; }
          .kl-ball1 { animation-delay: 0.2s; }
          .kl-ball2 { animation-delay: 0.4s; }
          .kl-ball3 { animation-delay: 0.6s; }
          .kl-ball4 { animation-delay: 0.8s; }
          .kl-ball5 { animation-delay: 1.0s; }
          .kl-ball6 { animation-delay: 1.2s; }
          .kl-ball7 { animation-delay: 1.4s; }
          .kl-ball8 { animation-delay: 1.6s; }
          .kl-ball9 { animation-delay: 1.8s; }

          @keyframes kl-move {
            0% {
              transform: translateY(0em);
            }
            50% {
              transform: translateY(11.85em);
            }
            100% {
              transform: translateY(0em);
            }
          }

          /* Center Favicon Badge */
          .kl-center-badge {
            position: absolute;
            z-index: 25;
            width: 4.4em;
            height: 4.4em;
            border-radius: 50%;
            background: #ffffff;
            border: 2px solid rgba(42, 131, 95, 0.25);
            box-shadow:
              0 8px 24px -4px rgba(0, 0, 0, 0.12),
              0 0 0 4px rgba(255, 255, 255, 0.85);
            display: flex;
            align-items: center;
            justify-content: center;
            animation: kl-pulse 3.63s ease-in-out infinite;
          }

          :root.dark .kl-center-badge,
          .dark .kl-center-badge {
            background: #151A42;
            border-color: rgba(42, 131, 95, 0.6);
            box-shadow:
              0 8px 24px -4px rgba(0, 0, 0, 0.5),
              0 0 0 4px rgba(21, 26, 66, 0.85);
          }

          @keyframes kl-pulse {
            0%, 100% {
              transform: scale(1);
            }
            50% {
              transform: scale(1.06);
            }
          }
        `}</style>

        <div className="kl-main">
          <div className="kl-up">
            {/* The 10 Radial Track Slots */}
            <div className="kl-loaders">
              <div className="kl-loader" />
              <div className="kl-loader" />
              <div className="kl-loader" />
              <div className="kl-loader" />
              <div className="kl-loader" />
              <div className="kl-loader" />
              <div className="kl-loader" />
              <div className="kl-loader" />
              <div className="kl-loader" />
              <div className="kl-loader" />
            </div>

            {/* Kinetic Rolling Balls */}
            <div className="kl-loadersB">
              <div className="kl-loaderA">
                <div className="kl-ball kl-ball0" />
              </div>
              <div className="kl-loaderA">
                <div className="kl-ball kl-ball1" />
              </div>
              <div className="kl-loaderA">
                <div className="kl-ball kl-ball2" />
              </div>
              <div className="kl-loaderA">
                <div className="kl-ball kl-ball3" />
              </div>
              <div className="kl-loaderA">
                <div className="kl-ball kl-ball4" />
              </div>
              <div className="kl-loaderA">
                <div className="kl-ball kl-ball5" />
              </div>
              <div className="kl-loaderA">
                <div className="kl-ball kl-ball6" />
              </div>
              <div className="kl-loaderA">
                <div className="kl-ball kl-ball7" />
              </div>
              <div className="kl-loaderA">
                <div className="kl-ball kl-ball8" />
              </div>
              <div className="kl-loaderA">
                <div className="kl-ball kl-ball9" />
              </div>
            </div>

            {/* Center Knotiq Rugs Favicon Badge */}
            <div className="kl-center-badge">
              <Image
                src="/icon.png"
                alt="Knotiq Rugs Logo"
                width={36}
                height={36}
                priority
                className="w-[60%] h-[60%] object-contain select-none pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* Brand Caption */}
        <div className="mt-8 text-center select-none">
          <p className="font-serif text-sm tracking-[0.28em] uppercase text-stone-800 dark:text-stone-200 font-medium">
            Knotiq Rugs
          </p>
          <p className="text-[11px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-400 mt-1 font-light">
            Handcrafting your experience...
          </p>
        </div>
      </div>
    </div>
  );
}
