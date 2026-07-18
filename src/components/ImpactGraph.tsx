"use client";

import { useEffect, useState } from "react";
import { GlobeCdn } from "./GlobeCdn";

type Confidence = "high" | "moderate";

type FeedEvent = {
  id: string;
  confidence: Confidence;
  tag: string;
  horizon: string;
  headline: string;
  chain: string[];
};

const FEED: FeedEvent[] = [
  {
    id: "1",
    confidence: "high",
    tag: "TARIFF",
    horizon: "4–8 wk",
    headline: "US imposes 25% tariff on Chinese EVs",
    chain: [
      "CN EV exports ↓",
      "MX contract manufacturing utilization ↑",
      "US used-EV prices soften",
    ],
  },
  {
    id: "2",
    confidence: "high",
    tag: "ENERGY",
    horizon: "2–5 wk",
    headline: "OPEC+ announces surprise 1.2M bpd supply cut",
    chain: [
      "Brent ↑",
      "IN refining margins compress",
      "DE chemicals feedstock costs ↑, capex deferral risk",
    ],
  },
  {
    id: "3",
    confidence: "moderate",
    tag: "SUPPLY CHAIN",
    horizon: "8–12 wk",
    headline: "Sony shifts image-sensor production to Hanoi",
    chain: [
      "VN electronics FDI ↑",
      "CN sensor makers cut prices",
      "global smartphone BOM deflation",
    ],
  },
  {
    id: "4",
    confidence: "high",
    tag: "LOGISTICS",
    horizon: "1–3 wk",
    headline: "Panama Canal draft restrictions reinstated",
    chain: [
      "Daily transits ↓",
      "US Gulf LNG shipping costs ↑",
      "Asian spot LNG firms",
    ],
  },
  {
    id: "5",
    confidence: "moderate",
    tag: "SEMIS",
    horizon: "12–20 wk",
    headline: "TSMC accelerates N2 capacity ramp in Arizona",
    chain: [
      "US advanced-node supply ↑",
      "JP specialty-gas exports ↑",
      "TW industrial power demand growth slows",
    ],
  },
];

const CONFIDENCE_DOT: Record<Confidence, string> = {
  high: "bg-[#56b6ec]",
  moderate: "bg-[#94a3b8]",
};

const CONFIDENCE_LABEL: Record<Confidence, string> = {
  high: "High confidence",
  moderate: "Moderate confidence",
};

function utcNow() {
  return new Date().toISOString().slice(11, 19);
}

export function ImpactGraph() {
  const [paused, setPaused] = useState(false);
  const [updated, setUpdated] = useState("00:00:00");

  useEffect(() => {
    setUpdated(utcNow());
    const id = setInterval(() => setUpdated(utcNow()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="bg-white px-4 py-16 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_8px_40px_rgba(0,0,0,0.06)]">
          <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
            {/* Globe panel */}
            <div className="border-b border-black/[0.06] p-5 sm:p-7 lg:border-b-0 lg:border-r">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mineshaft">
                    Global Impact Graph · 6 active
                  </p>
                  <h2 className="mt-1 font-heading text-xl text-black sm:text-2xl">
                    Live signal propagation
                  </h2>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-mineshaft">
                  <Legend dot="bg-[#ff4d4d]" label="Negative" />
                  <Legend dot="bg-[#34d399]" label="Positive" />
                  <Legend dot="bg-[#60a5fa]" label="Neutral" />
                </div>
              </div>

              <div className="relative mx-auto aspect-square w-full max-w-[520px]">
                <GlobeCdn className="h-full w-full" speed={0.004} />
              </div>

              <div className="mt-8 flex flex-col items-center gap-2 text-center lg:items-start lg:text-left">
                <h3 className="font-sf text-3xl font-bold tracking-tight sm:text-4xl">
                  <span className="text-aurora">Womo Labs</span>
                </h3>
                <p className="font-heading flex min-h-[1.35em] items-baseline justify-center text-xl sm:text-2xl lg:justify-start">
                  <GreenRotatingWord />
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Metric label="Events / 24h" value="128" />
                <Metric label="Countries hit" value="47" />
                <Metric label="Avg latency" value="3.2s" />
                <Metric label="Sentiment" value="-0.14" accent="text-[#e05252]" />
              </div>
            </div>

            {/* Live feed */}
            <div className="flex flex-col bg-[#fafafa]">
              <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4 sm:px-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mineshaft">
                  Live Feed
                </p>
                <span className="rounded-full bg-black/[0.06] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-mineshaft">
                  {paused ? "Paused" : "Streaming"}
                </span>
              </div>

              <ul className="flex-1 divide-y divide-black/[0.06] overflow-y-auto">
                {FEED.map((event) => (
                  <li key={event.id} className="px-5 py-4 sm:px-6">
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${CONFIDENCE_DOT[event.confidence]}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-black/[0.06] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-mineshaft">
                            {event.tag}
                          </span>
                          <span className="font-mono text-[10px] text-mineshaft/60">{event.horizon}</span>
                          <span className="font-mono text-[10px] text-mineshaft/60">
                            {CONFIDENCE_LABEL[event.confidence]}
                          </span>
                        </div>
                        <p className="mt-2 text-[13px] leading-snug text-black">{event.headline}</p>
                        <p className="mt-2 font-mono text-[11px] text-mineshaft">
                          {event.chain.slice(0, -1).join(" -> ")}{" "}
                          <span className="text-[#0f9f6e]">
                            {event.chain[event.chain.length - 1]}
                          </span>
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between border-t border-black/[0.06] bg-white px-5 py-3 sm:px-6">
                <span className="font-mono text-[10px] uppercase tracking-wider text-mineshaft/60">
                  Updated {updated} UTC
                </span>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="rounded-lg border border-black/10 px-3 py-1.5 font-mono text-[11px] text-mineshaft transition hover:border-black/25 hover:text-black"
                >
                  {paused ? "Resume" : "Pause"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const ROTATING_WORDS = ["Market Intelligence", "Risk Detection", "Signal Analysis"];

function GreenRotatingWord() {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"enter" | "exit">("enter");

  useEffect(() => {
    let swapTimeout: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      setPhase("exit");
      swapTimeout = setTimeout(() => {
        setIndex((i) => (i + 1) % ROTATING_WORDS.length);
        setPhase("enter");
      }, 350);
    }, 2200);
    return () => {
      clearInterval(interval);
      if (swapTimeout) clearTimeout(swapTimeout);
    };
  }, []);

  return (
    <span className="relative inline-block min-w-[17ch] text-center lg:text-left">
      <span
        key={`${index}-${phase}`}
        className={`text-aurora inline-block ${phase === "enter" ? "word-enter" : "word-exit"}`}
      >
        {ROTATING_WORDS[index]}
      </span>
    </span>
  );
}

function Legend({ dot, label }: { dot: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

function Metric({
  label,
  value,
  accent = "text-black",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-black/[0.06] bg-[#fafafa] px-4 py-3 dark:border-white/10 dark:bg-[#1c1c1e]">
      <p className="font-mono text-[10px] uppercase tracking-wider text-mineshaft">{label}</p>
      <p className={`mt-1 font-heading text-xl ${accent}`}>{value}</p>
    </div>
  );
}
