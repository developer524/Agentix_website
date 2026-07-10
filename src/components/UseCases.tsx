import { Reveal } from "./Reveal";

const ROWS: { fn: string; decision: string; value: string }[] = [
  {
    fn: "Financial planning",
    decision: "Budgets, funding, hedging under correlated shocks",
    value: "Liquidity safety, fewer surprises",
  },
  {
    fn: "Supply & operations",
    decision: "Sourcing, routing, inventory under disruption",
    value: "Lower cost to serve, higher service levels",
  },
  {
    fn: "Commercial & pricing",
    decision: "Price and mix versus demand response",
    value: "Protected margin, informed pricing",
  },
  {
    fn: "Workforce & capacity",
    decision: "Staffing and project portfolio versus demand",
    value: "Right-sized capacity, less waste",
  },
  {
    fn: "Process automation",
    decision: "Which workflows to automate, and how far",
    value: "De-risked automation",
  },
  {
    fn: "Risk & compliance",
    decision: "Exposure versus limits, covenants, and rules",
    value: "Fewer breaches, defensible decisions",
  },
];

export function UseCases() {
  return (
    <section id="solutions" className="bg-white px-6 py-24 sm:px-12">
      <div className="mx-auto max-w-[1440px]">
        <Reveal>
          <p className="text-[12px] uppercase tracking-[0.18em] text-mineshaft">
            Where value shows up
          </p>
          <h2 className="font-heading mt-5 max-w-3xl text-3xl leading-[1.25] text-black sm:text-[38px]">
            In every function, the model simulates and recommends.
          </h2>
          <p className="mt-6 max-w-2xl text-[15.5px] leading-[1.7] text-mineshaft">
            A human authorizes anything that moves money, commits capital, or
            affects a counterparty.
          </p>
        </Reveal>

        <Reveal delay={140}>
          <div className="mt-14 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr>
                  {["Function", "Decision it sharpens", "Business value"].map(
                    (h) => (
                      <th
                        key={h}
                        className="border-b border-black/10 pb-4 pr-6 text-[13px] font-medium uppercase tracking-[0.1em] text-scorpion"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row.fn}>
                    <td className="border-b border-black/10 py-5 pr-6 text-[15px] font-medium text-black">
                      {row.fn}
                    </td>
                    <td className="border-b border-black/10 py-5 pr-6 text-[14.5px] leading-[1.55] text-mineshaft">
                      {row.decision}
                    </td>
                    <td className="border-b border-black/10 py-5 pr-6 text-[14.5px] leading-[1.55] text-mineshaft">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
