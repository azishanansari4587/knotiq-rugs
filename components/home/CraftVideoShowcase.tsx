"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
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
    // "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,vc_auto,w_1280/KnotiqRugs/videos/Knots_zhsmuo.webm";
    "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_1280/KnotiqRugs/videos/wvr4wtbmuvn1xunr1q7i_u56jzq.webm";
    
  const videoMp4Url =
    // "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_1280/KnotiqRugs/videos/Knots_zhsmuo.mp4";
    "https://res.cloudinary.com/ibqqiajv/video/upload/q_auto,w_1280/KnotiqRugs/videos/wvr4wtbmuvn1xunr1q7i_u56jzq.mp4";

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

  const videoSchema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: "The Art of Hand-Knotting: Generational Loom Craftsmanship",
    description: "Step inside our Bhadohi atelier where millions of individual knots become timeless heirloom rugs.",
    thumbnailUrl: [posterUrl],
    uploadDate: "2026-01-01T00:00:00Z",
    contentUrl: videoMp4Url,
    embedUrl: "https://www.knotiqrugs.com/#craft-video",
    publisher: {
      "@type": "Organization",
      name: "Knotiq Rugs",
      url: "https://www.knotiqrugs.com",
      logo: {
        "@type": "ImageObject",
        url: "https://www.knotiqrugs.com/android-chrome-512x512.png",
      },
    },
  };

  return (
    <section id="craft-video" className="relative py-20 lg:py-28 bg-[#0E0C0A] text-white overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
      />
      {/* Background Decorative Ambient Glows */}
      <div className="absolute top-1/4 -left-40 w-96 h-96 bg-amber-700/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 -right-40 w-96 h-96 bg-amber-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-[1280px] mx-auto px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 lg:mb-14 gap-6">
          <div className="max-w-2xl">
            {/* Subtle Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-white/5 border border-white/10 text-stone-300 text-xs font-medium tracking-[0.2em] uppercase mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-gold" />
              <span>The Art of Hand-Knotting</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-normal text-stone-100 leading-[1.15] tracking-tight">
              Where Millions of Knots <br className="hidden sm:block" />
              <span className="italic font-light text-stone-300 font-serif">
                Become Timeless Art
              </span>
            </h2>
          </div>

          <div className="max-w-md">
            <p className="text-stone-300 text-sm sm:text-base font-light leading-relaxed mb-4">
              Step inside our Bhadohi atelier. Every strand of New Zealand wool, organic cotton, and hand-spun jute is knotted by master weavers honoring living generational weaving heritage.
            </p>
            <div className="flex items-center gap-6 text-xs tracking-wider uppercase text-stone-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-gold" /> 100% Handcrafted
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-gold" /> New Zealand Wool
              </span>
            </div>
          </div>
        </div>

        {/* Video Player Container */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => isPlaying && setShowControls(false)}
          className="group relative w-full rounded-xs overflow-hidden shadow-2xl border border-stone-800 bg-stone-950 aspect-[16/9] max-h-[720px]"
        >
          {/* High-Resolution Poster Image */}
          <div
            className={`absolute inset-0 transition-opacity duration-700 pointer-events-none z-0 ${
              isLoaded && isPlaying ? "opacity-0" : "opacity-100"
            }`}
          >
            <Image
              src={posterUrl}
              alt="The Art of Hand-Knotting - Knotiq Rugs Master Weavers"
              fill
              sizes="(max-width: 768px) 100vw, 1280px"
              className="object-cover"
              priority={false}
              loading="lazy"
            />
          </div>

          {/* Video Element */}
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
            {/* <track
              kind="captions"
              src="/captions/knots-en.vtt"
              srcLang="en"
              label="English"
              default
            /> */}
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
              <div className="w-8 h-8 border border-white/20 border-t-accent-gold rounded-full animate-spin motion-reduce:animate-none" />
            </div>
          )}

          {/* Subtle Top & Bottom Gradient Shadows */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/70 via-black/20 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

          {/* Center Play/Pause Indicator */}
          <button
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause craftsmanship film" : "Play craftsmanship film"}
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-all duration-300 hover:scale-105 hover:bg-white hover:text-ink shadow-2xl ${
              isPlaying && !showControls
                ? "opacity-0 scale-75 pointer-events-none"
                : "opacity-100 scale-100"
            }`}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 sm:w-7 sm:h-7" />
            ) : (
              <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-1" />
            )}
          </button>

          {/* Top Left Atelier Label */}
          <div
            className={`absolute top-4 left-4 sm:top-6 sm:left-6 transition-opacity duration-300 pointer-events-none ${
              showControls ? "opacity-100" : "opacity-0 md:opacity-100"
            }`}
          >
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xs bg-black/50 backdrop-blur-md border border-white/10 text-[11px] font-medium tracking-widest uppercase text-stone-200">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-gold" />
              <span>Atelier Loom &bull; Bhadohi, India</span>
            </div>
          </div>

          {/* Top Right Sound Toggle */}
          <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
            <button
              onClick={toggleMute}
              className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xs backdrop-blur-md border border-white/20 bg-black/40 text-stone-200 hover:bg-white hover:text-ink transition-all duration-300 text-xs tracking-wider uppercase"
              aria-label={isMuted ? "Unmute video audio" : "Mute video audio"}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Muted</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-accent-gold" />
                  <span>Sound On</span>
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
              className="group/progress relative h-1 sm:h-1.5 w-full bg-white/20 hover:h-2 rounded-none cursor-pointer transition-all duration-200 mb-3 overflow-hidden backdrop-blur-sm"
              title="Seek film"
            >
              <div
                className="h-full bg-white rounded-none relative transition-[width] duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Bottom Controls Row */}
            <div className="flex items-center justify-between gap-4">
              {/* Left Buttons: Play/Pause, Rewind, Sound */}
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={togglePlay}
                  className="w-8 h-8 rounded-xs bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors"
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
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
                  className="w-8 h-8 rounded-xs bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors"
                  aria-label="Replay film from beginning"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <span className="hidden sm:inline-block text-xs font-mono text-stone-400 tracking-wider ml-2">
                  Tibetan &amp; Persian Loom Technique
                </span>
              </div>

              {/* Right Buttons: Fullscreen & Link */}
              <div className="flex items-center gap-3">
                <Link
                  href="/journey"
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-xs bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-medium tracking-wider uppercase text-stone-200 transition-colors"
                >
                  <span>Our Heritage</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  onClick={toggleFullscreen}
                  className="w-8 h-8 rounded-xs bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors"
                  aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Highlights Grid Below Video - Truthful Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-10 pt-10 border-t border-stone-800">
          <div className="p-5 rounded-xs bg-stone-900/40 border border-stone-800">
            <span className="text-stone-100 font-serif text-2xl sm:text-3xl font-normal block mb-1">
              Bespoke
            </span>
            <span className="text-xs uppercase tracking-wider text-stone-400 font-medium block">
              Knot Density
            </span>
            <p className="text-[12px] text-stone-500 mt-1 font-light">
              Tied knot-by-knot [TODO_CONFIRM: KPSI range per construction]
            </p>
          </div>

          <div className="p-5 rounded-xs bg-stone-900/40 border border-stone-800">
            <span className="text-stone-100 font-serif text-2xl sm:text-3xl font-normal block mb-1">
              Artisan
            </span>
            <span className="text-xs uppercase tracking-wider text-stone-400 font-medium block">
              Weaver Network
            </span>
            <p className="text-[12px] text-stone-500 mt-1 font-light">
              Independent master weavers across Bhadohi
            </p>
          </div>

          <div className="p-5 rounded-xs bg-stone-900/40 border border-stone-800">
            <span className="text-stone-100 font-serif text-2xl sm:text-3xl font-normal block mb-1">
              100%
            </span>
            <span className="text-xs uppercase tracking-wider text-stone-400 font-medium block">
              Natural Fibres
            </span>
            <p className="text-[12px] text-stone-500 mt-1 font-light">
              New Zealand wool, cotton &amp; jute
            </p>
          </div>

          <div className="p-5 rounded-xs bg-stone-900/40 border border-stone-800">
            <span className="text-stone-100 font-serif text-2xl sm:text-3xl font-normal block mb-1">
              Heirloom
            </span>
            <span className="text-xs uppercase tracking-wider text-stone-400 font-medium block">
              Built to Endure
            </span>
            <p className="text-[12px] text-stone-500 mt-1 font-light">
              Engineered to age gracefully across generations
            </p>
          </div>
        </div>

        {/* Bottom Editorial Callout */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mt-10">
          <p className="text-stone-300 text-xs sm:text-sm font-light text-center sm:text-left">
            Have a custom space in mind? Our master looms weave bespoke dimensions, color palettes, and geometric silhouettes.
          </p>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/customize-inquiry"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xs bg-white text-ink text-xs font-medium tracking-[0.15em] uppercase transition-colors hover:bg-stone-200"
            >
              <span>Custom Rug Inquiry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/rugs"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xs bg-transparent hover:bg-white/10 border border-stone-700 text-stone-200 text-xs font-medium tracking-[0.15em] uppercase transition-colors"
            >
              <span>Browse All Rugs</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
