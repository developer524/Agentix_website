"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { Reveal } from "./Reveal";

const EASE = [0.22, 1, 0.36, 1] as const;

function ChapterShell({
  id,
  index,
  children,
  tone = "light",
}: {
  id: string;
  index: number;
  children: ReactNode;
  tone?: "light" | "muted";
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const opacity = useTransform(scrollYProgress, [0, 0.18, 0.82, 1], [0.55, 1, 1, 0.55]);
  const y = useTransform(scrollYProgress, [0, 0.18, 0.82, 1], [48, 0, 0, -32]);

  return (
    <motion.section
      id={id}
      ref={ref}
      style={{ opacity, y }}
      className={`brief-chapter ${tone === "muted" ? "bg-[#f5f5f7] dark:bg-[#111]" : "bg-[#fafafa] dark:bg-black"}`}
      data-chapter={index}
    >
      <div className="container-x py-20 sm:py-28 lg:py-32">{children}</div>
    </motion.section>
  );
}

function PhotoPanel({
  src,
  alt,
  label,
  sublabel,
  dim = "medium",
}: {
  src: string;
  alt: string;
  label: string;
  sublabel?: string;
  dim?: "light" | "medium" | "heavy";
}) {
  const dims = {
    light: "from-black/25 via-black/10 to-black/40",
    medium: "from-black/55 via-black/25 to-black/65",
    heavy: "from-black/70 via-black/40 to-black/80",
  };

  return (
    <div className="brief-photo relative aspect-[4/5] overflow-hidden rounded-2xl sm:aspect-[5/4] lg:aspect-[4/3]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
      <div className={`absolute inset-0 bg-gradient-to-t ${dims[dim]}`} />
      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">{sublabel}</p>
        <p className="mt-2 font-heading text-xl text-white sm:text-2xl">{label}</p>
      </div>
    </div>
  );
}

function WhatWomoIs() {
  return (
    <ChapterShell id="what-womo-is" index={0}>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <h2 className="font-heading mt-4 max-w-lg text-3xl leading-[1.12] text-black sm:text-[42px] dark:text-[#f5f5f7]">
            Radar for your market — not a rear-view mirror.
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-mineshaft">
            A forward-running model of where your market goes next — with the odds attached.
          </p>
        </Reveal>

        <div className="grid gap-3 sm:grid-cols-2">
          <Reveal delay={80}>
            <PhotoPanel
              src="/images/orbit/finance.jpg"
              alt="Financial dashboards showing historical data"
              sublabel="Today"
              label="Reports show what happened"
              dim="heavy"
            />
          </Reveal>
          <Reveal delay={160}>
            <PhotoPanel
              src="/images/orbit/satellite.jpg"
              alt="Satellite view representing forward signal coverage"
              sublabel="Tomorrow"
              label="WoMo shows what's coming"
              dim="medium"
            />
          </Reveal>
        </div>
      </div>
    </ChapterShell>
  );
}

function WhyItMatters() {
  const cards = [
    { stat: "Buy", line: "Before the shortage", img: "/images/orbit/logistics.jpg" },
    { stat: "Price", line: "Ahead of demand", img: "/images/news/autonomy.jpg" },
    { stat: "Hedge", line: "Before exposure lands", img: "/images/orbit/finance.jpg" },
    { stat: "Allocate", line: "Toward what's next", img: "/images/orbit/city.jpg" },
  ];

  return (
    <ChapterShell id="why-it-matters" index={1} tone="muted">
      <Reveal>
        <h2 className="font-heading mt-4 max-w-xl text-3xl leading-[1.12] text-black sm:text-[42px] dark:text-[#f5f5f7]">
          Timing is the entire game at scale.
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => (
          <Reveal key={c.stat} delay={i * 70}>
            <article className="brief-stat-card group relative overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={c.img}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
              <div className="relative flex min-h-[220px] flex-col justify-end p-5 sm:min-h-[260px] sm:p-6">
                <p className="font-heading text-3xl text-white">{c.stat}</p>
                <p className="mt-1 text-[13px] text-white/75">{c.line}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </ChapterShell>
  );
}

function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false, margin: "-20% 0px" });

  const steps = [
    { num: "01", title: "See the present", img: "/images/layers/layer-1.jpg" },
    { num: "02", title: "Understand the forces", img: "/images/layers/layer-3.jpg" },
    { num: "03", title: "Know what's next", img: "/images/layers/layer-5.jpg" },
  ];

  return (
    <ChapterShell id="how-it-works" index={2}>
      <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <Reveal>
          <h2 className="font-heading mt-4 text-3xl leading-[1.12] text-black sm:text-[42px] dark:text-[#f5f5f7]">
            Three steps.
            <br />
            Running continuously.
          </h2>
          <p className="brief-formula mt-8 rounded-xl border border-black/[0.06] bg-white px-5 py-4 font-mono text-[12px] leading-relaxed text-mineshaft dark:border-white/10 dark:bg-[#1c1c1e] sm:text-[13px]">
            market state + live forces → WoMo → odds on what&apos;s next
          </p>
        </Reveal>

        <div ref={ref} className="relative space-y-4">
          <div className="brief-pipeline-track absolute left-[27px] top-8 bottom-8 hidden w-px bg-black/10 sm:block dark:bg-white/15" />
          {steps.map((step, i) => (
            <motion.article
              key={step.num}
              initial={{ opacity: 0.4, x: 12 }}
              animate={inView ? { opacity: 1, x: 0 } : { opacity: 0.4, x: 12 }}
              transition={{ duration: 0.55, delay: i * 0.12, ease: EASE }}
              className="brief-step grid grid-cols-[auto_1fr] gap-4 rounded-2xl border border-black/[0.06] bg-white p-3 dark:border-white/10 dark:bg-[#1c1c1e] sm:grid-cols-[auto_140px_1fr] sm:items-center sm:gap-5 sm:p-4"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-black/10 bg-[#f5f5f7] font-mono text-[13px] text-black dark:border-white/15 dark:bg-[#2c2c2e] dark:text-[#f5f5f7]">
                {step.num}
              </span>
              <div className="relative col-span-2 h-24 overflow-hidden rounded-xl sm:col-span-1 sm:h-[88px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={step.img} alt="" className="h-full w-full object-cover" loading="lazy" />
              </div>
              <h3 className="col-span-2 font-heading text-lg text-black dark:text-[#f5f5f7] sm:col-span-1 sm:text-xl">
                {step.title}
              </h3>
            </motion.article>
          ))}
        </div>
      </div>
    </ChapterShell>
  );
}

function WhoItsFor() {
  const personas = [
    {
      role: "Hedge funds",
      want: "Edge before the move",
      img: "/images/news/research.jpg",
    },
    {
      role: "F500 executives",
      want: "Margin protected early",
      img: "/images/news/enterprise.jpg",
    },
    {
      role: "Operators",
      want: "Avoid the shock",
      img: "/images/orbit/logistics.jpg",
    },
    {
      role: "Investors",
      want: "Category to own",
      img: "/images/orbit/chips.jpg",
    },
  ];

  return (
    <ChapterShell id="who-its-for" index={3} tone="muted">
      <Reveal>
        <h2 className="font-heading mt-4 max-w-lg text-3xl leading-[1.12] text-black sm:text-[42px] dark:text-[#f5f5f7]">
          Where being early is worth billions.
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-3 sm:grid-cols-2">
        {personas.map((p, i) => (
          <Reveal key={p.role} delay={i * 60}>
            <article className="flex overflow-hidden rounded-2xl border border-black/[0.06] bg-white dark:border-white/10 dark:bg-[#1c1c1e]">
              <div className="relative w-[38%] min-w-[120px] shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.img} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="flex flex-col justify-center px-5 py-6 sm:px-7">
                <p className="font-heading text-lg text-black dark:text-[#f5f5f7]">{p.role}</p>
                <p className="mt-1 text-[13px] text-mineshaft">{p.want}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </ChapterShell>
  );
}

function WhatItReplaces() {
  const cols = [
    { label: "Business intelligence", hit: "What happened", miss: "What's next", active: false },
    { label: "LLM assistants", hit: "What can be said", miss: "Grounded odds", active: false },
    { label: "WoMo", hit: "Live market state", miss: "Forward scenarios", active: true },
  ];

  return (
    <ChapterShell id="what-it-replaces" index={4} tone="muted">
      <div className="grid items-end gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <h2 className="font-heading mt-4 text-3xl leading-[1.12] text-black sm:text-[42px] dark:text-[#f5f5f7]">
            The stale report.
            <br />
            The gut call.
          </h2>
        </Reveal>

        <div className="grid gap-3">
          {cols.map((c, i) => (
            <Reveal key={c.label} delay={i * 80}>
              <div
                className={`rounded-2xl border px-5 py-5 sm:px-6 sm:py-6 ${
                  c.active
                    ? "border-everglade bg-everglade text-white"
                    : "border-black/[0.06] bg-white text-black dark:border-white/10 dark:bg-[#1c1c1e] dark:text-[#f5f5f7]"
                }`}
              >
                <p className="font-heading text-lg">{c.label}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider ${
                      c.active ? "bg-white/15 text-white" : "bg-[#f5f5f7] text-mineshaft dark:bg-[#2c2c2e]"
                    }`}
                  >
                    {c.hit}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider ${
                      c.active ? "bg-white text-everglade" : "bg-black/[0.04] text-scorpion dark:bg-white/10"
                    }`}
                  >
                    {c.miss}
                  </span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <Reveal delay={160}>
        <div className="mt-20 text-center">
          <p className="text-purple-aurora font-heading text-2xl sm:text-[34px]">WoMo. See the next move.</p>
        </div>
      </Reveal>
    </ChapterShell>
  );
}

export function WomoBrief() {
  return (
    <div className="brief-stage stack-card stack-reveal-edge border-t border-black/[0.06] dark:border-white/[0.08]">
      <WhatWomoIs />
      <WhyItMatters />
      <HowItWorks />
      <WhoItsFor />
      <WhatItReplaces />
    </div>
  );
}
