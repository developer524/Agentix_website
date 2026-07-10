import { Reveal } from "./Reveal";

const STEPS: { label: string; text: string }[] = [
  {
    label: "The signal",
    text: "A supplier warns of a two-week delay on a key component. A dashboard shows the delay. A monitor shows today's inventory. The world model does more.",
  },
  {
    label: "The simulation",
    text: "It runs the delay forward through demand, inventory, and shipping thousands of times under normal variation — the chance of missing a customer commitment rises from 3% to 22%.",
  },
  {
    label: "The options",
    text: "Expedited freight brings it back to 6% at a stated cost. Switching one order to a second supplier brings it to 4% at a lower cost.",
  },
  {
    label: "The decision",
    text: "An agent proposes the second supplier plan, the system checks it against contract and budget rules, and a manager approves it.",
  },
];

export function WorkedExample() {
  return (
    <section className="section-inset relative -mt-2">
      <div className="overflow-hidden rounded-t-[clamp(20px,2.2vw,32px)] bg-cod px-6 py-24 text-white sm:px-12 sm:py-28">
      <div className="mx-auto max-w-[1440px]">
        <Reveal>
          <p className="text-[12px] uppercase tracking-[0.18em] text-white/60">
            How a decision actually runs
          </p>
          <h2 className="font-heading mt-5 max-w-3xl text-3xl leading-[1.25] text-white sm:text-[38px]">
            Rehearsed before it is real.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <Reveal key={step.label} delay={i * 120}>
              <article className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-7">
                <span className="font-heading text-[15px] text-mantis">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 text-[16px] font-medium text-white">
                  {step.label}
                </h3>
                <p className="mt-3 flex-1 text-[13.8px] leading-[1.65] text-white/70">
                  {step.text}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={200}>
          <p className="mt-12 max-w-3xl text-[15.5px] leading-[1.7] text-white/75">
            The decision takes minutes, is rehearsed before it is real, and
            leaves an auditable record of why it was made.
          </p>
        </Reveal>
      </div>
      </div>
    </section>
  );
}
