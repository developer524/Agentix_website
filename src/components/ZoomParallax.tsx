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
import Image from "next/image";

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
      <Image src={src} alt={alt ?? ""} fill sizes="25vw" className="h-full w-full object-cover" />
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

/** Original zoom parallax — matches provided reference implementation */
function ScatterParallax({ images }: { images: ParallaxImage[] }) {
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end start"],
  });

  const scale2 = useTransform(scrollYProgress, [0, 1], [1, 2.5]);
  const scale3 = useTransform(scrollYProgress, [0, 1], [1, 3]);
  const scale4 = useTransform(scrollYProgress, [0, 1], [1, 4]);
  const stickyOpacity = useTransform(scrollYProgress, [0.6, 0.85], [1, 0]);

  const scales = [scale4, scale3, scale3, scale2];
  const items = images.slice(0, 4);

  return (
    <div ref={container} className="relative h-[140vh]">
      <motion.div
        style={{ opacity: stickyOpacity }}
        className="sticky top-0 z-[1] h-screen overflow-hidden"
      >
        {items.map(({ src, alt, content }, index) => {
          const scale = scales[index % scales.length];
          const posIndex = items.length <= 4 ? index + 1 : index;

          return (
            <motion.div
              key={index}
              style={{ scale }}
              className={`absolute top-0 flex h-full w-full items-center justify-center ${positionClass(posIndex)}`}
            >
              <ParallaxTile src={src} alt={alt} content={content} />
            </motion.div>
          );
        })}
      </motion.div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[45vh] bg-gradient-to-b from-transparent via-[#0a0e1f]/40 to-[#0a0e1f]"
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
        <Image src={img.src} alt={img.alt ?? ""} fill sizes="(min-width: 1024px) 920px, 88vw" className="h-full w-full object-cover" />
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
              <Image src={img.src} alt={img.alt ?? ""} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="h-full w-full object-cover" />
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
