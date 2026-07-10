"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { GlassButton } from "./GlassButton";
import { Reveal } from "./Reveal";

const WORDS = ["Winning Outcomes", "Measurable Output", "Governed Action"];

const ORBIT_IMAGES: {
  src: string;
  alt: string;
  w: number;
  h: number;
  fallback: string;
}[] = [
  { src: "/images/orbit/lab.jpg", alt: "Laboratory research", w: 148, h: 116, fallback: "#193A29" },
  { src: "/images/orbit/robotics.jpg", alt: "Robotics automation", w: 122, h: 148, fallback: "#1a1a2e" },
  { src: "/images/orbit/finance.jpg", alt: "Financial analytics", w: 168, h: 128, fallback: "#2d1f3d" },
  { src: "/images/orbit/city.jpg", alt: "Urban operations", w: 134, h: 168, fallback: "#0f1724" },
  { src: "/images/orbit/satellite.jpg", alt: "Satellite telemetry", w: 158, h: 118, fallback: "#050816" },
  { src: "/images/orbit/energy.jpg", alt: "Renewable energy", w: 128, h: 100, fallback: "#193A29" },
  { src: "/images/orbit/chips.jpg", alt: "Semiconductor supply", w: 176, h: 134, fallback: "#111827" },
  { src: "/images/orbit/datacenter.jpg", alt: "Data infrastructure", w: 110, h: 142, fallback: "#0b1220" },
  { src: "/images/orbit/logistics.jpg", alt: "Global logistics", w: 152, h: 110, fallback: "#1e293b" },
  { src: "/images/orbit/wind.jpg", alt: "Wind energy", w: 106, h: 132, fallback: "#193A29" },
  { src: "/images/orbit/research.jpg", alt: "Scientific research", w: 184, h: 136, fallback: "#2a1f35" },
  { src: "/images/orbit/aerospace.jpg", alt: "Aerospace systems", w: 124, h: 96, fallback: "#050816" },
];

export const LAYERS: { stage: string; title: string; body: string; image: string }[] = [
  {
    stage: "Layer 1",
    title: "Grounded State",
    body: "An ontology and knowledge graph over ledgers, operational data, and market feeds. This is the durable asset: individual models get replaced, the grounded representation persists.",
    image: "/images/layers/layer-1.jpg",
  },
  {
    stage: "Layer 2",
    title: "Scenario Engine",
    body: "Monte Carlo and counterfactual rollouts that produce a distribution of outcomes, with calibrated confidence bands — not a single point forecast.",
    image: "/images/layers/layer-3.jpg",
  },
  {
    stage: "Layer 3",
    title: "Planning & Agents",
    body: "Agents propose actions and evaluate them against the simulator before anything is surfaced to a human.",
    image: "/images/layers/layer-4.jpg",
  },
  {
    stage: "Layer 4",
    title: "Governance & Action",
    body: "Policy guardrails, human approval on material actions, a full audit trail, and permissioned write-back to systems of record.",
    image: "/images/layers/layer-5.jpg",
  },
];

/** Compact headline + ∞ loop — lives inside the sticky stack card */
export function ArchitectureStage() {
  return (
    <section id="architecture" className="relative bg-white pb-16 pt-10">
      <div className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-visible">
        <InfinityField />

        <Reveal className="relative z-10 mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 text-center">
          <div className="rounded-3xl bg-white/85 px-8 py-10 shadow-[0_8px_60px_rgba(0,0,0,0.06)] backdrop-blur-md sm:px-12 sm:py-12">
            <div className="font-heading text-4xl leading-[1.06] text-black sm:text-6xl lg:text-[61px]">
              <div>One model. Three moves.</div>
              <div className="mt-1 flex items-baseline justify-center gap-3">
                <RotatingWord />
              </div>
            </div>
            <GlassButton
              href="#architecture-layers"
              variant="light"
              className="btn-glass-compact mx-auto mt-8 shadow-sm"
            >
              See the architecture
            </GlassButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Continuous looping layer cards — normal document flow below the stack */
export function ArchitectureLayers() {
  return (
    <section id="architecture-layers" className="relative bg-white pb-24 pt-8">
      <LayerLoop />
    </section>
  );
}

/** @deprecated use ArchitectureStage + ArchitectureLayers */
export function Showcase() {
  return (
    <>
      <ArchitectureStage />
      <ArchitectureLayers />
    </>
  );
}

function RotatingWord() {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"enter" | "exit">("enter");

  useEffect(() => {
    let swapTimeout: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      setPhase("exit");
      swapTimeout = setTimeout(() => {
        setIndex((i) => (i + 1) % WORDS.length);
        setPhase("enter");
      }, 350);
    }, 2200);
    return () => {
      clearInterval(interval);
      if (swapTimeout) clearTimeout(swapTimeout);
    };
  }, []);

  const current = WORDS[index];
  return (
    <span className="relative inline-block min-w-[17ch] text-center">
      <span
        key={`${index}-${phase}`}
        className={`text-purple-aurora inline-block ${phase === "enter" ? "word-enter" : "word-exit"}`}
      >
        {current}
      </span>
    </span>
  );
}

function infinityPoint(t: number, a: number) {
  const sinT = Math.sin(t);
  const cosT = Math.cos(t);
  const denom = 1 + sinT * sinT;
  return {
    x: (a * cosT) / denom,
    y: (a * sinT * cosT) / denom,
  };
}

function InfinityField() {
  const containerRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let raf = 0;
    let phase = 0;
    let last = performance.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SPEED = (Math.PI * 2) / 70000;
    const TILT = -0.22;
    const cosT = Math.cos(TILT);
    const sinT = Math.sin(TILT);

    const step = (now: number) => {
      const dt = now - last;
      last = now;
      if (!reduced) phase += SPEED * dt;

      const rect = container.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const a = Math.min(rect.width * 0.68, rect.height * 0.58);

      ORBIT_IMAGES.forEach((img, i) => {
        const el = tileRefs.current[i];
        if (!el) return;
        const t = phase + (i / ORBIT_IMAGES.length) * Math.PI * 2;
        const p = infinityPoint(t, a);
        const x = cx + p.x * cosT - p.y * sinT;
        const y = cy + p.x * sinT + p.y * cosT;
        const depth = (Math.sin(t - Math.PI / 2) + 1) / 2;
        const scale = 0.68 + depth * 0.62;
        el.style.transform = `translate(${x - img.w / 2}px, ${y - img.h / 2}px) scale(${scale})`;
        el.style.opacity = `${0.52 + depth * 0.48}`;
        el.style.zIndex = `${Math.round(depth * 10)}`;
        el.style.filter = `blur(${(1 - depth) * 1.1}px)`;
      });

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0"
      aria-hidden
    >
      {ORBIT_IMAGES.map((img, i) => (
        <OrbitTile key={img.src} img={img} index={i} tileRefs={tileRefs} />
      ))}
    </div>
  );
}

function OrbitTile({
  img,
  index,
  tileRefs,
}: {
  img: (typeof ORBIT_IMAGES)[number];
  index: number;
  tileRefs: MutableRefObject<(HTMLDivElement | null)[]>;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      ref={(el) => {
        tileRefs.current[index] = el;
      }}
      className="absolute left-0 top-0 overflow-hidden rounded-lg shadow-[0_10px_30px_rgba(0,0,0,0.14)] will-change-transform"
      style={{ width: img.w, height: img.h, background: failed ? img.fallback : undefined }}
    >
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={img.src}
          alt={img.alt}
          width={img.w}
          height={img.h}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}

function LayerCard({ layer }: { layer: (typeof LAYERS)[number] }) {
  return (
    <article className="w-[78vw] max-w-[360px] shrink-0 overflow-hidden rounded-2xl bg-white shadow-[0_2px_24px_rgba(0,0,0,0.06)]">
      <div className="relative h-40 w-full overflow-hidden bg-[#1e1530]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={layer.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
          aria-hidden
        />
        <span className="absolute bottom-4 left-5 text-[12px] uppercase tracking-[0.14em] text-white/90 drop-shadow-sm">
          {layer.stage}
        </span>
      </div>
      <div className="flex h-[250px] flex-col gap-4 p-6">
        <h3 className="font-heading text-[20px] leading-snug text-black sm:text-[22px]">
          {layer.title}
        </h3>
        <p className="text-[13.8px] leading-[1.6] text-mineshaft">{layer.body}</p>
      </div>
    </article>
  );
}

function LayerLoop() {
  // duplicate the set so the CSS marquee can loop seamlessly
  const loop = [...LAYERS, ...LAYERS];

  return (
    <div>
      <div className="container-x mb-10">
        <h2 className="font-heading text-2xl text-black sm:text-[33px]">
          The four-layer architecture.
        </h2>
      </div>

      <div className="layer-marquee overflow-hidden">
        <div className="layer-marquee-track flex gap-2 pl-6">
          {loop.map((layer, i) => (
            <LayerCard key={`${layer.title}-${i}`} layer={layer} />
          ))}
        </div>
      </div>
    </div>
  );
}
