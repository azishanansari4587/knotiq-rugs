"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Sparkles,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";

export default function CraftVideoShowcase() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Cloudinary Optimized Poster & Compressed Video Streams
  const posterUrl =
    "https://res.cloudinary.com/ibqqiajv/video/upload/so_0,q_auto,f_auto,w_800/KnotiqRugs/videos/Knots_zhsmuo.jpg";
  const videoWebmUrl =
    "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,vc_auto,w_1280/KnotiqRugs/videos/Knots_zhsmuo.webm";
  const videoMp4Url =
    "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_1280/KnotiqRugs/videos/Knots_zhsmuo.mp4";

  // Lazy load video only when user scrolls near this section
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShouldLoadVideo(true);
            const video = videoRef.current;
            if (video) {
              video.muted = isMuted;
              video
                .play()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
            }
          } else {
            const video = videoRef.current;
            if (video && !video.paused) {
              video.pause();
              setIsPlaying(false);
            }
          }
        });
      },
      { threshold: 0.15, rootMargin: "300px 0px" }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [isMuted]);

  // Update progress
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration || 1;
      setProgress((current / total) * 100);
    }
  };

  // Toggle Play / Pause
  const togglePlay = () => {
    if (!shouldLoadVideo) {
      setShouldLoadVideo(true);
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  // Toggle Mute
  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMuted = !videoRef.current.muted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  // Seek on progress bar click
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    videoRef.current.currentTime = pos * videoRef.current.duration;
  };

  // Toggle Fullscreen
  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  // Auto-hide controls when mouse is still
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3500);
  };

  return (
    <section className="relative py-20 lg:py-28 bg-[#0b0a09] text-white overflow-hidden">
      {/* Background Decorative Ambient Glows */}
      <div className="absolute top-1/4 -left-40 w-96 h-96 bg-amber-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 -right-40 w-96 h-96 bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/20 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 lg:mb-14 gap-6">
          <div className="max-w-2xl">
            {/* Golden Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold tracking-[0.2em] uppercase mb-4 shadow-[0_0_20px_rgba(245,158,11,0.15)]">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse motion-reduce:animate-none" />
              <span>The Art of Hand-Knotting</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-normal text-stone-100 leading-[1.15] tracking-tight">
              Where Millions of Knots <br className="hidden sm:block" />
              <span className="italic font-light text-amber-200/90 font-serif">
                Become Timeless Art
              </span>
            </h2>
          </div>

          <div className="max-w-md">
            <p className="text-stone-300 text-sm sm:text-base font-light leading-relaxed mb-4">
              Step inside the sacred rhythm of our master artisans. Every strand of highland wool and pure silk is hand-tied with generations of preserved heritage.
            </p>
            <div className="flex items-center gap-6 text-xs tracking-wider uppercase text-amber-300/80">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" /> 100% Handcrafted
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" /> Pure Heirloom Quality
              </span>
            </div>
          </div>
        </div>

        {/* Video Player Container */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => isPlaying && setShowControls(false)}
          className="group relative w-full rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl border border-stone-800/80 bg-stone-950 aspect-[16/9] max-h-[720px]"
        >
          {/* High-Resolution Poster Image (Loads in milliseconds, zero video bandwidth) */}
          <div
            className={`absolute inset-0 transition-opacity duration-700 pointer-events-none z-0 ${
              isLoaded && isPlaying ? "opacity-0" : "opacity-100"
            }`}
          >
            <Image
              src={posterUrl}
              alt="The Art of Hand-Knotting - Knotiq Rugs Master Weavers"
              fill
              sizes="(max-width: 768px) 100vw, 676px"
              className="object-cover"
              priority={false}
              loading="lazy"
            />
          </div>

          {/* Video Element (Preload none, lazy mounted source streams) */}
          <video
            ref={videoRef}
            poster={posterUrl}
            loop
            muted={isMuted}
            playsInline
            preload="none"
            onTimeUpdate={handleTimeUpdate}
            onLoadedData={() => setIsLoaded(true)}
            onPlaying={() => {
              setIsPlaying(true);
              setIsLoaded(true);
            }}
            onClick={togglePlay}
            className={`relative z-10 w-full h-full object-cover cursor-pointer transition-transform duration-700 ${
              isPlaying ? "scale-[1.002]" : "scale-100"
            }`}
          >
            <track
              kind="captions"
              src="/captions/knots-en.vtt"
              srcLang="en"
              label="English"
              default
            />
            {shouldLoadVideo && (
              <>
                <source src={videoWebmUrl} type="video/webm" />
                <source src={videoMp4Url} type="video/mp4" />
              </>
            )}
          </video>

          {/* Fallback Loader Placeholder */}
          {!isLoaded && (
            <div className="absolute inset-0 bg-stone-950 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 border-2 border-amber-500/30 border-t-amber-400 rounded-full animate-spin motion-reduce:animate-none" />
              <p className="text-xs uppercase tracking-[0.25em] text-stone-400 font-light">
                Loading Craftsmanship Film...
              </p>
            </div>
          )}

          {/* Subtle Top & Bottom Gradient Shadows */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 via-black/20 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

          {/* Center Play/Pause Indicator (shown on hover or when paused) */}
          <button
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause video" : "Play video"}
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-all duration-300 hover:scale-110 hover:bg-amber-500 hover:border-amber-400 hover:text-stone-950 shadow-2xl ${
              isPlaying && !showControls
                ? "opacity-0 scale-75 pointer-events-none"
                : "opacity-100 scale-100"
            }`}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 sm:w-8 sm:h-8" />
            ) : (
              <Play className="w-6 h-6 sm:w-8 sm:h-8 fill-current ml-1" />
            )}
          </button>

          {/* Top Left Watermark / Tag */}
          <div
            className={`absolute top-4 left-4 sm:top-6 sm:left-6 transition-opacity duration-300 pointer-events-none ${
              showControls ? "opacity-100" : "opacity-0 md:opacity-100"
            }`}
          >
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-[11px] font-medium tracking-widest uppercase text-stone-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse motion-reduce:animate-none" />
              <span>Cinema Reel • Knotiq Rugs</span>
            </div>
          </div>

          {/* Top Right Sound Toggle Pill (Very Accessible & Eye-catching) */}
          <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
            <button
              onClick={toggleMute}
              className={`flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full backdrop-blur-md border transition-all duration-300 shadow-xl ${
                isMuted
                  ? "bg-amber-500/20 border-amber-400/40 text-amber-200 hover:bg-amber-500 hover:text-stone-950"
                  : "bg-white/20 border-white/30 text-white hover:bg-white hover:text-stone-950"
              }`}
              title={isMuted ? "Click to enable sound" : "Mute audio"}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4 text-amber-300" />
                  <span className="text-xs font-semibold tracking-wider uppercase">
                    Sound Off
                  </span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-emerald-300 animate-pulse" />
                  <span className="text-xs font-semibold tracking-wider uppercase">
                    Sound On
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Bottom Bar: Progress & Full Controls */}
          <div
            className={`absolute bottom-0 inset-x-0 p-4 sm:p-6 z-20 transition-all duration-300 ${
              showControls || !isPlaying
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-2 pointer-events-none"
            }`}
          >
            {/* Interactive Progress Bar */}
            <div
              onClick={handleProgressClick}
              className="group/progress relative h-1.5 sm:h-2 w-full bg-white/20 hover:h-2.5 rounded-full cursor-pointer transition-all duration-200 mb-3 overflow-hidden backdrop-blur-sm"
              title="Click to seek"
            >
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-amber-300 to-amber-200 rounded-full relative transition-[width] duration-100"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md opacity-0 group-hover/progress:opacity-100 transition-opacity" />
              </div>
            </div>

            {/* Bottom Controls Row */}
            <div className="flex items-center justify-between gap-4">
              {/* Left Buttons: Play/Pause, Rewind, Sound */}
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={togglePlay}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors"
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.currentTime = 0;
                      videoRef.current.play();
                      setIsPlaying(true);
                    }
                  }}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors"
                  title="Replay from start"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={toggleMute}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors"
                  aria-label={isMuted ? "Unmute" : "Mute"}
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4 text-stone-300" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-amber-300" />
                  )}
                </button>

                <span className="hidden sm:inline-block text-xs font-mono text-stone-300 tracking-wider ml-1">
                  Master Knotting in Motion
                </span>
              </div>

              {/* Right Buttons: Fullscreen & Quick Link */}
              <div className="flex items-center gap-3">
                <Link
                  href="/artisans"
                  className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-medium tracking-wider uppercase text-stone-200 transition-colors"
                >
                  <span>Meet Artisans</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  onClick={toggleFullscreen}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors"
                  aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Highlights Grid Below Video */}
        
        {/* <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-10 pt-10 border-t border-stone-800/80">
          <div className="p-4 rounded-xl bg-stone-900/50 border border-stone-800/60 backdrop-blur-sm">
            <span className="text-amber-400 font-serif text-2xl sm:text-3xl font-normal block mb-1">
              300+
            </span>
            <span className="text-xs uppercase tracking-wider text-stone-400 font-medium block">
              Knots Per Sq. Inch
            </span>
            <p className="text-[11px] text-stone-400 mt-1 font-light">
              Unrivaled structural precision
            </p>
          </div>

          <div className="p-4 rounded-xl bg-stone-900/50 border border-stone-800/60 backdrop-blur-sm">
            <span className="text-amber-400 font-serif text-2xl sm:text-3xl font-normal block mb-1">
              180+
            </span>
            <span className="text-xs uppercase tracking-wider text-stone-400 font-medium block">
              Days Per Rug
            </span>
            <p className="text-[11px] text-stone-400 mt-1 font-light">
              Meticulously tied by master weavers
            </p>
          </div>

          <div className="p-4 rounded-xl bg-stone-900/50 border border-stone-800/60 backdrop-blur-sm">
            <span className="text-amber-400 font-serif text-2xl sm:text-3xl font-normal block mb-1">
              100%
            </span>
            <span className="text-xs uppercase tracking-wider text-stone-400 font-medium block">
              Pure Silk & Wool
            </span>
            <p className="text-[11px] text-stone-400 mt-1 font-light">
              Ethically sourced natural fibres
            </p>
          </div>

          <div className="p-4 rounded-xl bg-stone-900/50 border border-stone-800/60 backdrop-blur-sm">
            <span className="text-amber-400 font-serif text-2xl sm:text-3xl font-normal block mb-1">
              Heirloom
            </span>
            <span className="text-xs uppercase tracking-wider text-stone-400 font-medium block">
              Crafted To Last
            </span>
            <p className="text-[11px] text-stone-400 mt-1 font-light">
              Passed through generations
            </p>
          </div>
        </div> */}

        {/* Bottom CTA Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mt-10">
          <p className="text-stone-300 text-xs sm:text-sm font-light text-center sm:text-left">
            Have a custom space in mind? Our master looms can weave bespoke sizes, hues, and motifs.
          </p>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/customize-inquiry"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold tracking-[0.15em] uppercase transition-all duration-300 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 hover:-translate-y-0.5"
            >
              <span>Custom Rug Inquiry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/collections"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-transparent hover:bg-white/10 border border-stone-700 text-stone-200 text-xs font-medium tracking-[0.15em] uppercase transition-all duration-300"
            >
              <span>Browse All Rugs</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
