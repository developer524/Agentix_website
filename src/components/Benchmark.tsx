import { Reveal } from "./Reveal";

const CARDS = [
  {
    label: "01 — Observes state",
    title: "A grounded, machine-checkable picture of the business.",
    body: "Maintains the business as it actually is right now: positions, exposures, obligations, inventory, commitments, and counterparties.",
    accent: "#123449",
  },
  {
    label: "02 — Simulates dynamics",
    title: "How that state evolves under decisions, shocks, and time.",
    body: "Uses both learned patterns and hard rules — like accounting identities and contractual triggers — to model what happens next.",
    accent: "#79648C",
  },
  {
    label: "03 — Plans over actions",
    title: "Rehearse a decision thousands of times before it goes live.",
    body: "Agents test a decision inside the model before it ever touches a live system — so the business can trust it enough to act, not just advise.",
    accent: "#A45D83",
  },
];

export function Benchmark() {
  return (
    <section id="definition" className="section-inset relative -mt-4">
      <div className="rounded-t-2xl bg-white px-6 py-24 sm:px-12">
        <div className="mx-auto max-w-[1440px]">
          <Reveal>
            <p className="text-[12px] uppercase tracking-[0.18em] text-mineshaft">
              What an Enterprise World Model is
            </p>
            <h2 className="font-heading mt-5 max-w-3xl text-3xl leading-[1.25] text-black sm:text-[38px]">
              A governed, continuously reconciled simulator of your
              organization&apos;s operational and financial reality.
            </h2>
            <p className="mt-6 max-w-2xl text-[15.5px] leading-[1.7] text-mineshaft">
              It does three things a chatbot or dashboard cannot. It is not a
              bigger language model, and it is not a conventional BI dashboard —
              it is the layer that lets automation rehearse a decision before
              it reaches production.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-7 md:grid-cols-3">
            {CARDS.map((card, i) => (
              <Reveal key={card.title} delay={i * 130}>
                <article className="flex h-full flex-col rounded-2xl bg-concrete p-9 transition-transform duration-300 hover:-translate-y-1">
                  <span
                    className="mb-12 inline-block h-16 w-16 rounded-full"
                    style={{
                      background: `radial-gradient(circle at 35% 35%, ${card.accent}, #0a0e1f 130%)`,
                    }}
                  />
                  <p className="text-[12px] uppercase tracking-[0.14em] text-scorpion">
                    {card.label}
                  </p>
                  <h3 className="font-heading mt-3 text-[21.6px] leading-[1.35] text-black">
                    {card.title}
                  </h3>
                  <p className="mt-5 flex-1 text-[14.4px] leading-[1.6] text-mineshaft">
                    {card.body}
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
