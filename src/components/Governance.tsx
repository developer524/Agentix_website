import { Reveal } from "./Reveal";

const CONTROLS: { risk: string; description: string; control: string }[] = [
  {
    risk: "Fidelity gap",
    description: "A plausible but wrong projection.",
    control:
      "Continuous back-testing and confidence and tail-risk measures on every output.",
  },
  {
    risk: "Drift",
    description: "The model diverging from the real business.",
    control:
      "Continuous reconciliation to systems of record and error monitoring.",
  },
  {
    risk: "Ungrounded reasoning",
    description: "Hallucination or lost grounding.",
    control:
      "Every proposed action is validated against the ontology before it is surfaced.",
  },
  {
    risk: "Accountability",
    description: "Unclear ownership of an automated decision.",
    control:
      "A complete audit trail, human approval on material actions, and explicit authority ceilings.",
  },
  {
    risk: "Proxy risk",
    description: "The model becoming more influential than reality.",
    control:
      "Bounded authority and measuring realized outcomes against predictions.",
  },
];

export function Governance() {
  return (
    <section id="governance" className="relative bg-concrete px-6 py-24 sm:px-12 sm:py-28">
      <div className="mx-auto max-w-[1440px]">
        <Reveal>
          <p className="text-[12px] uppercase tracking-[0.18em] text-mineshaft">
            Trust &amp; governance
          </p>
          <h2 className="font-heading mt-5 max-w-3xl text-3xl leading-[1.25] text-black sm:text-[38px]">
            Every principal risk is paired with an explicit control.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CONTROLS.map((item, i) => (
            <Reveal key={item.risk} delay={i * 100}>
              <article className="flex h-full flex-col rounded-2xl bg-white p-8">
                <h3 className="font-heading text-[19px] text-black">
                  {item.risk}
                </h3>
                <p className="mt-2 text-[13.5px] italic leading-[1.6] text-scorpion">
                  {item.description}
                </p>
                <div className="mt-6 border-t border-black/10 pt-5">
                  <p className="text-[11.5px] uppercase tracking-[0.14em] text-scorpion">
                    Controlled by
                  </p>
                  <p className="mt-2 text-[14px] leading-[1.65] text-mineshaft">
                    {item.control}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}

          {/* closing statement fills the last grid cell */}
          <Reveal delay={500}>
            <article className="flex h-full flex-col justify-center rounded-2xl bg-everglade p-8">
              <p className="font-heading text-[22px] leading-[1.4] text-white">
                Governance is not bolted on afterward. It is the layer through
                which every action must pass.
              </p>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
