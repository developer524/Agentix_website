import { LayeredText } from "./LayeredText";
import { Reveal } from "./Reveal";

/* the five-rung capability ladder: each line's bottom word becomes the next
   line's top word, so the hover shift reads as climbing one rung */
const LINES = [
  { top: "\u00A0", bottom: "DESCRIPTIVE" },
  { top: "DESCRIPTIVE", bottom: "REAL-TIME" },
  { top: "REAL-TIME", bottom: "PREDICTIVE" },
  { top: "PREDICTIVE", bottom: "PRESCRIPTIVE" },
  { top: "PRESCRIPTIVE", bottom: "AUTONOMOUS" },
  { top: "AUTONOMOUS", bottom: "\u00A0" },
];

const PRINCIPLES: { title: string; body: string }[] = [
  {
    title: "Start where the data is richest",
    body: "Ground one well-instrumented domain fully before expanding.",
  },
  {
    title: "Invest in the semantic layer first",
    body: "The ontology and knowledge graph outlast any individual model.",
  },
  {
    title: "Measure and publish fidelity by horizon",
    body: "Authority to act is earned with evidence.",
  },
  {
    title: "Separate simulation from execution",
    body: "Capture value from better decisions before granting any autonomy over money or operations.",
  },
  {
    title: "Govern from day one",
    body: "Audit trails and human approval are prerequisites for scale, not later additions.",
  },
];

export function Manifesto() {
  return (
    <section className="bg-white px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-[1440px]">
        <Reveal>
          <p className="text-center text-[12px] uppercase tracking-[0.18em] text-mineshaft">
            The adoption path — reports to governed action
          </p>
        </Reveal>

        {/* fixed-height stage keeps the isometric ladder contained */}
        <Reveal delay={120}>
          <div className="relative mx-auto mt-6 flex h-[min(72vw,380px)] w-full max-w-3xl items-center justify-center overflow-hidden sm:mt-8 sm:h-[400px] lg:h-[420px]">
            <LayeredText
              lines={LINES}
              fontSize="clamp(26px, 4.2vw, 58px)"
              lineHeight={52}
              lineHeightMd={32}
              className="!py-0"
            />
          </div>
        </Reveal>

        <Reveal delay={200}>
          <p className="mx-auto mt-10 max-w-2xl text-center text-[14px] leading-relaxed text-mineshaft sm:mt-12">
            Organizations should climb only as fast as demonstrated fidelity
            and controls allow, and only in domains where the stakes of an
            error are bounded. Most value in early deployments is captured at
            the predictive and prescriptive rungs, well before any autonomy is
            granted.
          </p>
        </Reveal>

        <div className="mx-auto mt-16 max-w-[1200px] sm:mt-20">
          <Reveal>
            <p className="text-center text-[12px] uppercase tracking-[0.18em] text-mineshaft">
              Five principles for leaders
            </p>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {PRINCIPLES.map((p, i) => (
              <Reveal key={p.title} delay={i * 90}>
                <article className="flex h-full flex-col rounded-2xl bg-concrete p-6">
                  <span className="font-heading text-[15px] text-everglade">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-[14.5px] font-medium leading-snug text-black">
                    {p.title}
                  </h3>
                  <p className="mt-2.5 text-[12.8px] leading-[1.6] text-mineshaft">
                    {p.body}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
