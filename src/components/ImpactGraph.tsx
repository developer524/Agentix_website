"use client";

import { useEffect, useState } from "react";
import { GlobeCdn } from "./GlobeCdn";

type Sentiment = "negative" | "positive" | "neutral";
type Confidence = "High confidence" | "Moderate confidence";

type CausalSignal = {
  id: string;
  sentiment: Sentiment;
  tag: string;
  confidence: Confidence;
  horizon: string;
  headline: string;
  chain: string;
};

const SIGNALS: CausalSignal[] = [
  {
    id: "1",
    sentiment: "positive",
    tag: "SEMIS",
    confidence: "Moderate confidence",
    horizon: "12–20 wk horizon",
    headline: "TSMC accelerates N2 capacity ramp in Arizona",
    chain:
      "US advanced-node supply ↑ → JP specialty-gas exports ↑ → TW industrial power demand growth slows",
  },
  {
    id: "2",
    sentiment: "negative",
    tag: "TARIFF",
    confidence: "High confidence",
    horizon: "4–8 wk horizon",
    headline: "US imposes 25% tariff on Chinese EVs",
    chain:
      "CN EV exports ↓ → MX contract manufacturing utilization ↑ → US used-EV prices soften",
  },
  {
    id: "3",
    sentiment: "negative",
    tag: "ENERGY",
    confidence: "High confidence",
    horizon: "2–5 wk horizon",
    headline: "OPEC+ announces surprise 1.2M bpd supply cut",
    chain:
      "Brent ↑ → IN refining margins compress → DE chemicals feedstock costs ↑, capex deferral risk",
  },
  {
    id: "4",
    sentiment: "positive",
    tag: "SUPPLY CHAIN",
    confidence: "Moderate confidence",
    horizon: "8–12 wk horizon",
    headline: "Sony shifts image-sensor production to Hanoi",
    chain:
      "VN electronics FDI ↑ → CN sensor makers cut prices → global smartphone BOM deflation",
  },
  {
    id: "5",
    sentiment: "positive",
    tag: "LOGISTICS",
    confidence: "High confidence",
    horizon: "1–3 wk horizon",
    headline: "Panama Canal draft restrictions reinstated",
    chain:
      "Daily transits ↓ → US Gulf LNG shipping costs ↑ → Asian spot LNG firms",
  },
  {
    id: "6",
    sentiment: "positive",
    tag: "POLICY",
    confidence: "Moderate confidence",
    horizon: "6–10 wk horizon",
    headline: "EU carbon border adjustment enters full enforcement",
    chain:
      "EU steel import costs ↑ → TR/IN exporters redirect to MENA → GCC construction input prices ease",
  },
];

type ArcSignal = {
  tag: string;
  route: string;
  sentiment: Sentiment;
};

const ARC_SIGNALS: ArcSignal[] = [
  { tag: "SEMIS", route: "TW → US → JP", sentiment: "neutral" },
  { tag: "TARIFF", route: "US → MX → US", sentiment: "negative" },
  { tag: "ENERGY", route: "SA → IN → DE", sentiment: "negative" },
  { tag: "SUPPLY CHAIN", route: "JP → VN → CN", sentiment: "positive" },
  { tag: "LOGISTICS", route: "PA → US → SG", sentiment: "positive" },
  { tag: "POLICY", route: "EU → TR/IN → GCC", sentiment: "positive" },
];

const SENTIMENT_DOT: Record<Sentiment, string> = {
  negative: "bg-[#ff4d4d]",
  positive: "bg-[#34d399]",
  neutral: "bg-[#f59e0b]",
};

const TERMINAL_COLOR: Record<Sentiment, string> = {
  negative: "text-[#e05252]",
  positive: "text-[#16a34a]",
  neutral: "text-[#d97706]",
};

const CONFIDENCE_COLOR: Record<Confidence, string> = {
  "High confidence": "text-[#16a34a]",
  "Moderate confidence": "text-[#d97706]",
};

function utcNow() {
  return new Date().toUTCString().slice(17, 25);
}

export function ImpactGraph() {
  const [updated, setUpdated] = useState(utcNow);

  useEffect(() => {
    const id = setInterval(() => setUpdated(utcNow()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="bg-white px-4 py-16 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_8px_40px_rgba(0,0,0,0.06)]">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr]">

            {/* ── Left Panel: Globe + Signals ── */}
            <div className="border-b border-black/[0.06] p-5 sm:p-7 lg:border-b-0 lg:border-r">
              {/* Header */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mineshaft">
                    Global Impact Graph · 6 Active
                  </p>
                  <h2 className="mt-1 font-heading text-xl text-black sm:text-2xl">
                    Signal propagation
                  </h2>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-mineshaft">
                  <Legend dot="bg-[#ff4d4d]" label="Negative" />
                  <Legend dot="bg-[#34d399]" label="Positive" />
                  <Legend dot="bg-[#60a5fa]" label="Neutral" />
                </div>
              </div>

              {/* Globe */}
              <div className="relative mx-auto aspect-square w-full max-w-[480px]">
                <GlobeCdn className="h-full w-full" speed={0.004} />
              </div>


              {/* WoMo brand + tagline */}
              <div className="mt-7 flex flex-col items-center gap-1 text-center lg:items-start lg:text-left">
                <h3 className="font-sf text-3xl font-bold tracking-tight sm:text-4xl">
                  <span className="text-aurora">WoMo</span>
                </h3>
                <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-mineshaft">
                  World Of Modeled Outcomes
                </p>
              </div>

              {/* Stats row */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Metric label="Causal Edges" value="100K+" sub="validated" />
                <Metric label="Entities Modeled" value="150K+" sub="canonical" />
                <Metric label="Industries Covered" value="15+" />
                <Metric label="Chain Depth" value="2nd & 3rd order" isWide />
              </div>
            </div>

            {/* ── Right Panel: Causal Signal Feed ── */}
            <div className="flex flex-col bg-[#fafafa]">
              {/* Panel header */}
              <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4 sm:px-6">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mineshaft">
                    Signal Feed
                  </p>
                </div>
                <span className="rounded-full bg-black/[0.06] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-mineshaft">
                  Representative Output
                </span>
              </div>

              {/* Signal cards */}
              <ul className="flex-1 divide-y divide-black/[0.06] overflow-y-auto">
                {SIGNALS.map((signal) => (
                  <li key={signal.id} className="px-5 py-4 sm:px-6">
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${SENTIMENT_DOT[signal.sentiment]}`}
                      />
                      <div className="min-w-0 flex-1">
                        {/* Tag + confidence + horizon */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="rounded bg-black/[0.06] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-mineshaft">
                            {signal.tag}
                          </span>
                          <span className={`font-mono text-[10px] ${CONFIDENCE_COLOR[signal.confidence]}`}>
                            {signal.confidence}
                          </span>
                          <span className="font-mono text-[10px] text-mineshaft/50">
                            · {signal.horizon}
                          </span>
                        </div>
                        {/* Headline */}
                        <p className="mt-2 text-[13px] font-medium leading-snug text-black">
                          {signal.headline}
                        </p>
                        {/* Causal chain */}
                        <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-mineshaft/70">
                          {signal.chain}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Footer disclaimer */}
              <div className="border-t border-black/[0.06] bg-white px-5 py-4 sm:px-6">
                <div className="mb-3 border-t border-black/[0.08]" />
                <p className="font-mono text-[10px] leading-relaxed text-mineshaft/60">
                  Illustrative second- and third-order chains from the WOMO Enterprise World Model.
                  Live feeds available in sovereign deployments.
                </p>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-mineshaft/40">
                  Updated {updated} UTC
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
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
  sub,
  accent = "text-black",
  isWide = false,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
  isWide?: boolean;
}) {
  return (
    <div className={`rounded-xl border border-black/[0.06] bg-white px-4 py-3 ${isWide ? "col-span-2 sm:col-span-1" : ""}`}>
      <p className="font-mono text-[9px] uppercase tracking-wider text-mineshaft leading-tight">{label}</p>
      <p className={`mt-1 font-heading text-[17px] leading-tight ${accent}`}>{value}</p>
      {sub && (
        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-mineshaft/50">{sub}</p>
      )}
    </div>
  );
}
