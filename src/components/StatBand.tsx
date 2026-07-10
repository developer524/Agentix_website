import { Reveal } from "./Reveal";

const STATS: { value: string; label: string; source: string }[] = [
  {
    value: "$2.6–4.4T",
    label:
      "Estimated annual value from generative AI across 63 enterprise use cases",
    source: "McKinsey",
  },
  {
    value: "~31% CAGR",
    label:
      "Projected growth of the World Model market, physical-AI proxy, 2024 to 2033 ($81B to $960B)",
    source: "Grand View Research",
  },
  {
    value: "62% vs 23%",
    label:
      "Share of organizations experimenting with AI agents versus those actually scaling them",
    source: "McKinsey State of AI 2025",
  },
  {
    value: ">40%",
    label:
      "Share of agentic AI projects analysts expect to be cancelled by 2027",
    source: "Gartner",
  },
];

export function StatBand() {
  return (
    <section className="section-inset py-4">
      <div className="hero-card mx-auto flex max-w-[1600px] flex-col gap-2 bg-black p-2 lg:flex-row lg:p-3">
        {/* video-style visual card */}
        <Reveal className="lg:w-[362px] lg:shrink-0">
          <div className="relative h-[280px] overflow-hidden rounded-3xl bg-black lg:h-full lg:min-h-[504px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/statband-visual.png"
              alt="Data streams flowing through a neural network visualization"
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 to-transparent" />
            <span className="absolute bottom-5 left-5 text-[12px] tracking-wide text-white/80">
              The WoMo Labs World Model
            </span>
          </div>
        </Reveal>

        {/* four-metric strip */}
        <Reveal delay={120} className="flex-1">
          <div className="flex h-full flex-col justify-center rounded-2xl bg-everglade px-8 py-12 sm:px-14">
            <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
              {STATS.map((stat) => (
                <div key={stat.value}>
                  <p className="font-heading text-4xl leading-none text-white sm:text-5xl lg:text-[54px]">
                    {stat.value}
                  </p>
                  <p className="mt-4 max-w-sm text-[13.5px] leading-[1.6] text-white/80">
                    {stat.label}
                  </p>
                  <p className="mt-1.5 text-[12px] uppercase tracking-wide text-white/50">
                    {stat.source}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-12 border-t border-white/10 pt-5 text-[11.5px] leading-relaxed text-white/45">
              All quantitative figures are third-party estimates (McKinsey,
              Gartner, Grand View Research, Precedence Research), consistent
              with the whitepaper&apos;s sourcing note.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
