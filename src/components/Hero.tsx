"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { GlassButton } from "./GlassButton";

export function Hero() {
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoFailed) return;

    const play = () => {
      video.play().catch(() => {});
    };

    play();
    video.addEventListener("canplay", play);
    return () => video.removeEventListener("canplay", play);
  }, [videoFailed]);

  // Pause the background video when the hero card is not in view
  const inView = useInView(cardRef, { margin: "-20% 0px" });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (inView && !videoFailed) {
      video.play().catch(() => {});
    } else {
      try {
        video.pause();
      } catch {
        // ignore pause failures
      }
    }
  }, [inView, videoFailed]);

  useEffect(() => {
    const card = cardRef.current;
    const content = contentRef.current;
    if (!card || !content) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const p = Math.min(1, y / vh);
      card.style.transform = `scale(${1 - p * 0.04})`;
      card.style.opacity = `${1 - p * 0.35}`;
      content.style.transform = `translateY(${p * 90}px)`;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section className="section-inset relative flex min-h-[calc(100dvh-72px)] flex-col pb-0">
      <div
        ref={cardRef}
        className="hero-card relative flex min-h-0 flex-1 flex-col overflow-hidden bg-black will-change-transform"
        style={{ transformOrigin: "50% 100%" }}
      >
        {videoFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/images/hero-stars.png"
            alt=""
            loading="eager"
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
          />
        ) : (
          <video
            ref={videoRef}
            src="/videos/hero-womo.mp4"
            poster="/images/hero-stars.png"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden
            onError={() => setVideoFailed(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-black/45" />
        <div className="hero-grid pointer-events-none absolute inset-0" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 55% 45% at 50% 36%, rgba(139,92,246,0.12), transparent 70%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-48"
          style={{
            background: "linear-gradient(to top, rgba(10,14,31,0.9), transparent)",
          }}
        />

        <div
          ref={contentRef}
          className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 py-16 text-center will-change-transform sm:py-20"
        >
          <p className="text-[14px] uppercase tracking-[0.2em] text-white/50">
            <span className="text-white/70">Womo Labs</span>
            <span className="mx-2 text-white/30">·</span>
            World Oracle for Modern Organizations
          </p>

          <h1 className="font-heading mt-4 text-balance text-[40px] leading-[1.08] text-white sm:text-6xl lg:text-[64px]">
            The enterprise
            <br className="hidden lg:block" /> world model.
          </h1>

          <p className="text-purple-aurora mt-8 max-w-3xl font-heading text-[20px] leading-snug sm:text-[26px] lg:text-[30px]">
            The Enterprise World Model is how they finally understand it, simulate it, and safely act within
            it.
          </p>

          <p className="mt-6 max-w-2xl text-pretty text-[15px] leading-relaxed text-silver sm:text-[16px]">
            Womo Labs shows you your market&apos;s next move before it happens, with the odds attached, so you
            act one step ahead instead of one step behind.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <GlassButton href="mailto:hello@agentix.pro" variant="dark">
              Talk to us
            </GlassButton>
            <GlassButton href="#what-womo-labs-is" variant="dark">
              Learn more
            </GlassButton>
          </div>
        </div>
      </div>
    </section>
  );
}
