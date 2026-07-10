"use client";

import {
  useScroll,
  useTransform,
  motion,
  useReducedMotion,
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";
import { useRef, useState, useEffect, type ReactNode } from "react";

export type ParallaxImage = {
  src: string;
  alt?: string;
  content?: ReactNode;
};

type ZoomParallaxProps = {
  images: ParallaxImage[];
  mode?: "scatter" | "sequential";
  focusedIndex?: number;
  onFocusChange?: (index: number) => void;
};

function positionClass(index: number) {
  switch (index) {
    case 1:
      return "[&>div]:!-top-[30vh] [&>div]:!left-[5vw] [&>div]:!h-[30vh] [&>div]:!w-[35vw]";
    case 2:
      return "[&>div]:!-top-[10vh] [&>div]:!-left-[25vw] [&>div]:!h-[45vh] [&>div]:!w-[20vw]";
    case 3:
      return "[&>div]:!left-[27.5vw] [&>div]:!h-[25vh] [&>div]:!w-[25vw]";
    case 4:
      return "[&>div]:!top-[27.5vh] [&>div]:!left-[5vw] [&>div]:!h-[25vh] [&>div]:!w-[20vw]";
    case 5:
      return "[&>div]:!top-[27.5vh] [&>div]:!-left-[22.5vw] [&>div]:!h-[25vh] [&>div]:!w-[30vw]";
    case 6:
      return "[&>div]:!top-[22.5vh] [&>div]:!left-[25vw] [&>div]:!h-[15vh] [&>div]:!w-[15vw]";
    default:
      return "";
  }
}

function ParallaxTile({ src, alt, content }: ParallaxImage) {
  return (
    <div className="relative h-[25vh] w-[25vw] overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt ?? ""}
        className="h-full w-full object-cover"
        loading="lazy"
      />
      {content && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />
          <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
            {content}
          </div>
        </>
      )}
    </div>
  );
}

// Per-card animation configs: [scaleStart, scaleEnd, yStart(vh), yEnd(vh), rotate]
const CARD_CONFIGS = [
  { scaleStart: 1, scaleEnd: 4.5, yStart: 0,   yEnd: -18, rotate: -3 },
  { scaleStart: 1, scaleEnd: 3.5, yStart: 0,   yEnd:  14, rotate:  2 },
  { scaleStart: 1, scaleEnd: 3.2, yStart: 0,   yEnd: -10, rotate:  4 },
  { scaleStart: 1, scaleEnd: 2.8, yStart: 0,   yEnd:  20, rotate: -2 },
];

function ScatterCard({
  src, alt, content, index, scrollYProgress,
}: ParallaxImage & { index: number; scrollYProgress: MotionValue<number> }) {
  const cfg = CARD_CONFIGS[index % CARD_CONFIGS.length];
  const scale = useTransform(scrollYProgress, [0, 1], [cfg.scaleStart, cfg.scaleEnd]);
  const y     = useTransform(scrollYProgress, [0, 1], [`${cfg.yStart}vh`, `${cfg.yEnd}vh`]);
  const rotate = useTransform(scrollYProgress, [0, 0.5, 1], [0, cfg.rotate * 0.4, cfg.rotate]);
  const posIndex = index + 1;
  return (
    <motion.div
      style={{ scale, y, rotate }}
      className={`absolute top-0 flex h-full w-full items-center justify-center ${positionClass(posIndex)}`}
    >
      <ParallaxTile src={src} alt={alt} content={content} />
    </motion.div>
  );
}

/** Enhanced scatter parallax with scale + Y-translation + rotation per card */
function ScatterParallax({ images }: { images: ParallaxImage[] }) {
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end start"],
  });

  const stickyOpacity = useTransform(scrollYProgress, [0.55, 0.82], [1, 0]);
  const items = images.slice(0, 4);

  return (
    <div ref={container} className="relative h-[160vh] -mb-[80vh]">
      <motion.div
        style={{ opacity: stickyOpacity }}
        className="sticky top-0 z-[1] h-screen overflow-hidden bg-white"
      >
        {items.map(({ src, alt, content }, index) => (
          <ScatterCard
            key={index}
            src={src}
            alt={alt}
            content={content}
            index={index}
            scrollYProgress={scrollYProgress}
          />
        ))}
      </motion.div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[45vh] bg-gradient-to-b from-transparent via-[#120c1c]/40 to-[#120c1c]"
      />
    </div>
  );
}

function FocusParallax({
  images,
  focusedIndex = 0,
  onFocusChange,
}: {
  images: ParallaxImage[];
  focusedIndex?: number;
  onFocusChange?: (index: number) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(focusedIndex);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = Math.min(images.length - 1, Math.floor(v * images.length));
    if (idx !== active) {
      setActive(idx);
      onFocusChange?.(idx);
    }
  });

  const scrollToIndex = (i: number) => {
    const el = container.current;
    if (!el) return;
    const top = el.offsetTop + (i / images.length) * el.offsetHeight;
    window.scrollTo({ top, behavior: "smooth" });
    setActive(i);
    onFocusChange?.(i);
  };

  useEffect(() => {
    if (focusedIndex !== active) {
      scrollToIndex(focusedIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusedIndex]);

  return (
    <div ref={container} className="relative" style={{ height: `${images.length * 100}vh` }}>
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden bg-white">
        <div className="relative flex flex-1 items-center justify-center">
          {images.map((img, index) => (
            <FocusSlide
              key={`${img.src}-${index}`}
              img={img}
              index={index}
              total={images.length}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>

        <div className="flex shrink-0 items-center justify-center gap-2 pb-8 pt-4">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === active ? "true" : undefined}
              onClick={() => scrollToIndex(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === active ? "w-8 bg-black" : "w-2 bg-black/25 hover:bg-black/40"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function FocusSlide({
  img,
  index,
  total,
  scrollYProgress,
}: {
  img: ParallaxImage;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
}) {
  const segment = 1 / total;
  const start = index * segment;
  const end = (index + 1) * segment;
  const mid = (start + end) / 2;

  const opacity = useTransform(
    scrollYProgress,
    [start, mid - segment * 0.15, mid + segment * 0.15, end],
    [0, 1, 1, 0]
  );
  const scale = useTransform(scrollYProgress, [start, mid, end], [0.72, 1, 0.72]);

  return (
    <motion.div
      style={{ opacity, scale }}
      className="absolute inset-0 flex items-center justify-center will-change-transform"
    >
      <div className="relative h-[min(72vh,680px)] w-[min(88vw,920px)] overflow-hidden rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.22)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img.src}
          alt={img.alt ?? ""}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        {img.content && (
          <>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />
            <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-7 lg:p-8">
              {img.content}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

export function ZoomParallax({
  images,
  mode = "scatter",
  focusedIndex = 0,
  onFocusChange,
}: ZoomParallaxProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    const items = images.slice(0, 7);
    return (
      <div className="bg-white px-6 py-8">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((img, index) => (
            <div
              key={`${img.src}-${index}`}
              className="relative aspect-[4/3] w-full overflow-hidden rounded-xl"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt ?? ""} className="h-full w-full object-cover" />
              {img.content && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  {img.content}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "sequential") {
    return (
      <FocusParallax
        images={images}
        focusedIndex={focusedIndex}
        onFocusChange={onFocusChange}
      />
    );
  }

  return <ScatterParallax images={images} />;
}
